import { decide, STEPS } from "@/demo/lib/agent";
import { DEFAULT_VAT_RATE, DEMO_TODAY } from "@/demo/lib/company";
import { yearOf } from "@/demo/lib/dates";
import { EMAILS } from "@/demo/lib/emails";
import { buildInvoice } from "@/demo/lib/invoice";
import { formatEuro } from "@/demo/lib/money";
import { issueNumber, NO_DOCUMENTS, type Counters } from "@/demo/lib/numbering";
import { draftReply } from "@/demo/lib/reply";
import type { Extraction, Invoice, Outcome } from "@/demo/lib/types";

export type RunStatus =
  | "idle"
  | "running"
  | "awaiting"
  | "sent"
  | "signed"
  | "paid";

export const STATUS_LABELS: Record<RunStatus, string> = {
  idle: "Nouveau",
  running: "En cours",
  awaiting: "À valider",
  sent: "Envoyé",
  signed: "Signé",
  paid: "Payé",
};

/** Where one email stands in the journey. */
export type Run = {
  status: RunStatus;
  /** How many steps of the agent are done. */
  done: number;
  durations: number[];
  extraction?: Extraction;
  outcome?: Outcome;
  reply?: string;
  invoice?: Invoice;
};

export type LogEntry = {
  id: number;
  time: string;
  subject: string;
  label: string;
  detail?: string;
  /** Simulated duration in milliseconds; none for what a human did. */
  duration: number | null;
};

export type State = {
  selected: string;
  runs: Record<string, Run>;
  counters: Counters;
  vatRate: number;
  log: LogEntry[];
};

export type Action =
  | { type: "select"; emailId: string }
  | { type: "vat"; rate: number }
  | { type: "start"; emailId: string }
  | {
      type: "step";
      emailId: string;
      index: number;
      duration: number;
      time: string;
      extraction?: Extraction;
    }
  | { type: "edit"; emailId: string; reply: string }
  | { type: "send"; emailId: string; time: string }
  | { type: "sign"; emailId: string; time: string }
  | { type: "pay"; emailId: string; time: string }
  | { type: "reset" };

const IDLE: Run = { status: "idle", done: 0, durations: [] };

export function initialState(): State {
  return {
    selected: EMAILS[0]!.id,
    runs: Object.fromEntries(EMAILS.map((email) => [email.id, IDLE])),
    counters: NO_DOCUMENTS,
    vatRate: DEFAULT_VAT_RATE,
    log: [],
  };
}

function subjectOf(emailId: string): string {
  return EMAILS.find((email) => email.id === emailId)?.subject ?? emailId;
}

function withLog(
  state: State,
  emailId: string,
  entry: Omit<LogEntry, "id" | "subject">,
): LogEntry[] {
  return [
    ...state.log,
    { ...entry, id: state.log.length + 1, subject: subjectOf(emailId) },
  ];
}

function stepDetail(run: Run, stepId: string): string | undefined {
  if (stepId === "extract" && run.extraction) {
    return `confiance ${Math.round(run.extraction.confidence * 100)} %`;
  }
  if (stepId === "quote" && run.outcome) {
    return run.outcome.kind === "quote"
      ? `${run.outcome.quote.number}, ${formatEuro(run.outcome.quote.totals.total)} TTC`
      : "sur visite, rendez-vous proposé";
  }
  return undefined;
}

export function reducer(state: State, action: Action): State {
  if (action.type === "reset") return initialState();
  if (action.type === "select") return { ...state, selected: action.emailId };
  if (action.type === "vat") return { ...state, vatRate: action.rate };

  const run = state.runs[action.emailId];
  if (!run) return state;
  const update = (next: Run, rest: Partial<State> = {}): State => ({
    ...state,
    ...rest,
    runs: { ...state.runs, [action.emailId]: next },
  });

  switch (action.type) {
    case "start":
      if (run.status !== "idle") return state;
      return update({ ...IDLE, status: "running" });

    case "step": {
      // A step only counts in its turn: a late or repeated one is dropped.
      if (run.status !== "running" || run.done !== action.index) return state;
      const step = STEPS[action.index];
      if (!step) return state;

      const next: Run = {
        ...run,
        done: action.index + 1,
        durations: [...run.durations, action.duration],
      };
      let counters = state.counters;

      if (step.id === "extract") next.extraction = action.extraction;
      if (step.id === "quote" && next.extraction) {
        const decision = decide(next.extraction, {
          counters,
          today: DEMO_TODAY,
          vatRate: state.vatRate,
        });
        next.outcome = decision.outcome;
        counters = decision.counters;
      }
      if (step.id === "reply" && next.extraction && next.outcome) {
        next.reply = draftReply(next.extraction, next.outcome);
      }
      if (step.id === "await") next.status = "awaiting";

      return update(next, {
        counters,
        log: withLog(state, action.emailId, {
          time: action.time,
          label: step.label,
          detail: stepDetail(next, step.id),
          duration: action.duration,
        }),
      });
    }

    case "edit":
      if (run.status !== "awaiting") return state;
      return update({ ...run, reply: action.reply });

    case "send":
      if (run.status !== "awaiting") return state;
      return update(
        { ...run, status: "sent" },
        {
          log: withLog(state, action.emailId, {
            time: action.time,
            label: "Validation humaine : réponse envoyée (simulé)",
            duration: null,
          }),
        },
      );

    case "sign": {
      if (run.status !== "sent" || run.outcome?.kind !== "quote") return state;
      const issued = issueNumber(
        state.counters,
        "invoice",
        yearOf(DEMO_TODAY),
      );
      const invoice = buildInvoice(run.outcome.quote, {
        number: issued.number,
        today: DEMO_TODAY,
      });
      return update(
        { ...run, status: "signed", invoice },
        {
          counters: issued.counters,
          log: withLog(state, action.emailId, {
            time: action.time,
            label: "Devis signé par le client (simulé) : facture émise",
            detail: invoice.number,
            duration: null,
          }),
        },
      );
    }

    case "pay":
      if (run.status !== "signed") return state;
      return update(
        { ...run, status: "paid" },
        {
          log: withLog(state, action.emailId, {
            time: action.time,
            label: "Paiement reçu (simulé) : relance annulée",
            detail: run.invoice?.number,
            duration: null,
          }),
        },
      );
  }
}
