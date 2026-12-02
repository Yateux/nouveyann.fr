import type { ReactNode } from "react";
import { Check, Sparkles, UserCheck } from "lucide-react";
import { DocumentSheet } from "@/demo/components/DocumentSheet";
import { FactSheet } from "@/demo/components/FactSheet";
import { FollowUp } from "@/demo/components/FollowUp";
import { ReplyDraft } from "@/demo/components/ReplyDraft";
import { AGENTS, QUOTE_STEPS, type StepId } from "@/demo/lib/agents";
import { DEMO_TODAY, VAT_RATES } from "@/demo/lib/company";
import { formatDay, formatSlot } from "@/demo/lib/dates";
import { formatDuration } from "@/demo/lib/format";
import { formatRate } from "@/demo/lib/money";
import { REQUEST_LABELS } from "@/demo/lib/pricing";
import type { Email, Urgency } from "@/demo/lib/types";
import type { Run } from "@/demo/lib/workspace";
import styles from "./AgentPanel.module.css";
import ui from "./ui.module.css";

const URGENCY: Record<Urgency, { label: string; chip: string }> = {
  urgente: { label: "Urgente", chip: `${ui.chip} ${ui.chipWarn}` },
  "sous-48h": { label: "Sous 48 h", chip: `${ui.chip} ${ui.chipWarn}` },
  normale: { label: "Normale", chip: ui.chip },
};

type StepState = "pending" | "running" | "done" | "waiting";

/**
 * The agent at work on one mail: who it is, what it is about to do, then each
 * step as it happens, with what it produced right under it.
 */
export function AgentPanel({
  email,
  run,
  vatRate,
  source,
  onLaunch,
  onVat,
  onEdit,
  onSend,
  onSign,
  onPay,
}: {
  email: Email;
  run: Run;
  vatRate: number;
  /** Where the extraction comes from, as its provider names it. */
  source: string;
  onLaunch: () => void;
  onVat: (rate: number) => void;
  onEdit: (reply: string) => void;
  onSend: () => void;
  onSign: () => void;
  onPay: () => void;
}) {
  const agent = AGENTS.devis;
  const started = run.status !== "idle";
  const sent =
    run.status === "sent" || run.status === "signed" || run.status === "paid";

  function stateOf(index: number, id: StepId): StepState {
    if (index < run.done) {
      return id === "await" && run.status === "awaiting" ? "waiting" : "done";
    }
    return run.status === "running" && index === run.done
      ? "running"
      : "pending";
  }

  function output(id: StepId): ReactNode {
    const { extraction, outcome } = run;

    if (id === "extract" && extraction) {
      const urgency = URGENCY[extraction.request.urgency];
      return (
        <FactSheet
          title="Fiche extraite du mail"
          source={source}
          groups={[
            {
              title: "Client",
              fields: [
                { term: "Nom", value: extraction.client.name },
                { term: "E-mail", value: extraction.client.email },
                { term: "Téléphone", value: extraction.client.phone },
                { term: "Adresse", value: extraction.client.address },
                { term: "Ville", value: extraction.client.city },
              ],
            },
            {
              title: "Demande",
              fields: [
                {
                  term: "Type",
                  value: REQUEST_LABELS[extraction.request.type],
                },
                { term: "Description", value: extraction.request.description },
                {
                  term: "Urgence",
                  value: <span className={urgency.chip}>{urgency.label}</span>,
                },
                {
                  term: "Disponibilités",
                  value: extraction.request.availability,
                },
              ],
            },
          ]}
          missing={extraction.missing}
          confidence={extraction.confidence}
        />
      );
    }

    if (id === "quote" && extraction && outcome?.kind === "quote") {
      const { quote } = outcome;
      return (
        <DocumentSheet
          kind="Devis"
          number={quote.number}
          status={
            run.status === "signed" || run.status === "paid"
              ? { label: "Signé", className: `${ui.chip} ${ui.chipOk}` }
              : sent
                ? { label: "Envoyé", className: `${ui.chip} ${ui.chipOk}` }
                : { label: "Brouillon", className: ui.chip }
          }
          meta={[
            { term: "Date", value: formatDay(quote.issuedOn) },
            {
              term: "Validité",
              value: `${quote.validityDays} jours, jusqu’au ${formatDay(quote.validUntil)}`,
            },
          ]}
          client={extraction.client}
          lines={quote.lines}
          totals={quote.totals}
          note={quote.note}
          mentions={[
            "Prix issus d’une grille fictive. Document de démonstration, sans valeur contractuelle.",
          ]}
        />
      );
    }

    if (id === "quote" && outcome?.kind === "visit") {
      return (
        <div className={`${ui.sheet} ${ui.reveal}`}>
          <div className={ui.cardHead}>
            <h4 className={ui.cardTitle}>Devis sur visite</h4>
            <span className={ui.chip}>Rendez-vous proposé</span>
          </div>
          <p>{outcome.appointment.reason}</p>
          <p className={ui.hint}>
            Aucun prix n’est avancé : l’agent propose deux créneaux.
          </p>
          <ul className={styles.slots}>
            {outcome.appointment.slots.map((slot) => (
              <li key={slot.day} className={styles.slot}>
                {formatSlot(slot)}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (id === "reply" && run.reply !== undefined && extraction) {
      return (
        <ReplyDraft
          reply={run.reply}
          to={{
            name: extraction.client.name,
            email: extraction.client.email,
          }}
          subject={email.subject}
          attachment={
            outcome?.kind === "quote" ? `${outcome.quote.number}.pdf` : undefined
          }
          status={run.status}
          onChange={onEdit}
          onSend={onSend}
        />
      );
    }

    return null;
  }

  return (
    <section className={styles.agent} aria-labelledby="agent-title">
      <div className={styles.head}>
        <div className={styles.identity}>
          <span className={styles.mark} aria-hidden="true">
            <Sparkles />
          </span>
          <div>
            <h3 id="agent-title" className={styles.name}>
              Agent {agent.name}
            </h3>
            <p className={styles.role}>{agent.role}</p>
          </div>
        </div>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnPrimary}`}
          disabled={started}
          onClick={onLaunch}
        >
          {run.status === "idle"
            ? "Lancer l’agent"
            : run.status === "running"
              ? "Agent en cours…"
              : "Agent terminé"}
        </button>
      </div>

      <ol className={styles.steps}>
        {QUOTE_STEPS.map((step, index) => {
          const state = stateOf(index, step.id);
          const validated = step.id === "await" && state === "done";
          const result = state === "pending" ? null : output(step.id);

          return (
            <li key={step.id} className={styles.step} data-state={state}>
              <span className={styles.point} aria-hidden="true">
                {state === "done" ? (
                  <Check strokeWidth={3} />
                ) : state === "waiting" ? (
                  <UserCheck />
                ) : (
                  <span>{index + 1}</span>
                )}
              </span>
              <div>
                <div className={styles.line}>
                  <h4 className={styles.label}>
                    {validated ? "Validé par un humain" : step.label}
                    <span className={ui.srOnly}>
                      {state === "done"
                        ? " : terminé"
                        : state === "waiting"
                          ? " : votre accord est attendu"
                          : state === "running"
                            ? " : en cours"
                            : " : à venir"}
                    </span>
                  </h4>
                  {index < run.done ? (
                    <span className={styles.duration}>
                      {formatDuration(run.durations[index] ?? 0)}
                    </span>
                  ) : null}
                </div>
                <p className={styles.explain}>{step.explain}</p>

                {step.id === "quote" && !started ? (
                  <label className={styles.settings} style={{ marginTop: 8 }}>
                    TVA appliquée
                    <select
                      className={styles.select}
                      value={vatRate}
                      onChange={(event) => onVat(Number(event.target.value))}
                    >
                      {VAT_RATES.map((rate) => (
                        <option key={rate} value={rate}>
                          {formatRate(rate)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}

                {result ? <div className={styles.output}>{result}</div> : null}
              </div>
            </li>
          );
        })}
      </ol>

      {sent ? (
        // The demo could stop at the sent quote: what follows is there for
        // whoever wants to see the invoice, and stays folded otherwise.
        <details className={`${styles.more} ${ui.reveal}`}>
          <summary>
            {run.outcome?.kind === "quote"
              ? "Voir la suite : signature, facture, relances, paiement"
              : "Voir la suite"}
          </summary>
          <FollowUp
            run={run}
            sentOn={DEMO_TODAY}
            onSign={onSign}
            onPay={onPay}
          />
        </details>
      ) : null}

    </section>
  );
}
