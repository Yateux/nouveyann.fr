import { decide } from "@/demo/lib/agent";
import { AGENTS, QUOTE_STEPS } from "@/demo/lib/agents";
import { EMAILS } from "@/demo/lib/emails";
import { DEFAULT_VAT_RATE, DEMO_TODAY } from "@/demo/lib/company";
import { yearOf } from "@/demo/lib/dates";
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

/** Where one email stands in the journey. */
export type Run = {
  status: RunStatus;
  /** Opened at least once: an unread mail is set in bold, as in any inbox. */
  opened: boolean;
  /** How many steps of the agent are done. */
  done: number;
  durations: number[];
  reply?: string;
  extraction?: Extraction;
  outcome?: Outcome;
  invoice?: Invoice;
};

/** The label of a mail in the list, once the agent has touched it. */
export function statusLabel(run: Run): string | null {
  switch (run.status) {
    case "idle":
      return null;
    case "running":
      return "En cours";
    case "awaiting":
      return "À valider";
    case "sent":
      return "Envoyé";
    case "signed":
      return "Signé";
    case "paid":
      return "Payé";
  }
}

export type LogEntry = {
  id: number;
  time: string;
  agent: string;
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

const IDLE: Run = { status: "idle", opened: false, done: 0, durations: [] };

export function initialState(): State {
  const selected = EMAILS[0]!.id;
  const runs: Record<string, Run> = {};
  for (const email of EMAILS) runs[email.id] = IDLE;
  runs[selected] = { ...IDLE, opened: true };

  return {
    selected,
    runs,
    counters: NO_DOCUMENTS,
    vatRate: DEFAULT_VAT_RATE,
    log: [],
  };
}

function withLog(
  state: State,
  emailId: string,
  entry: Omit<LogEntry, "id" | "subject" | "agent">,
): LogEntry[] {
  const subject =
    EMAILS.find((email) => email.id === emailId)?.subject ?? emailId;
  return [
    ...state.log,
    { ...entry, id: state.log.length + 1, agent: AGENTS.devis.name, subject },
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
  if (action.type === "vat") return { ...state, vatRate: action.rate };

  const run = state.runs[action.emailId];
  if (!run) return state;
  const update = (next: Run, rest: Partial<State> = {}): State => ({
    ...state,
    ...rest,
    runs: { ...state.runs, [action.emailId]: next },
  });

  switch (action.type) {
    case "select":
      return update({ ...run, opened: true }, { selected: action.emailId });

    case "start":
      if (run.status !== "idle") return state;
      return update({ ...IDLE, opened: true, status: "running" });

    case "step": {
      // A step only counts in its turn: a late or repeated one is dropped.
      if (run.status !== "running" || run.done !== action.index) return state;
      const step = QUOTE_STEPS[action.index];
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
