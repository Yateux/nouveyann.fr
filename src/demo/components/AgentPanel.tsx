import type { ReactNode } from "react";
import {
  Archive,
  CalendarPlus,
  Check,
  CornerUpRight,
  FolderInput,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { DocumentSheet } from "@/demo/components/DocumentSheet";
import { FactSheet } from "@/demo/components/FactSheet";
import { FollowUp } from "@/demo/components/FollowUp";
import { ReplyDraft } from "@/demo/components/ReplyDraft";
import type { PaperKind } from "@/demo/lib/admin/types";
import type { Agent, StepId } from "@/demo/lib/agents";
import { DEMO_TODAY, VAT_RATES } from "@/demo/lib/company";
import { formatDay, formatSlot } from "@/demo/lib/dates";
import { formatDuration } from "@/demo/lib/format";
import { formatEuro, formatRate } from "@/demo/lib/money";
import { REQUEST_LABELS } from "@/demo/lib/pricing";
import { SHOP } from "@/demo/lib/support/company";
import { supportAttachment } from "@/demo/lib/support/reply";
import type { SupportCategory, Tone } from "@/demo/lib/support/types";
import type { Email, Urgency } from "@/demo/lib/types";
import type { Run } from "@/demo/lib/workspace";
import styles from "./AgentPanel.module.css";
import ui from "./ui.module.css";

const URGENCY: Record<Urgency, { label: string; chip: string }> = {
  urgente: { label: "Urgente", chip: `${ui.chip} ${ui.chipWarn}` },
  "sous-48h": { label: "Sous 48 h", chip: `${ui.chip} ${ui.chipWarn}` },
  normale: { label: "Normale", chip: ui.chip },
};

const CATEGORY: Record<SupportCategory, string> = {
  livraison: "Livraison",
  retour: "Retour",
  facturation: "Facturation",
  litige: "Produit endommagé",
};

const TONE: Record<Tone, { label: string; chip: string }> = {
  calme: { label: "Calme", chip: ui.chip },
  inquiet: { label: "Inquiet", chip: ui.chip },
  mécontent: { label: "Mécontent", chip: `${ui.chip} ${ui.chipWarn}` },
};

const PAPER_KIND: Record<PaperKind, string> = {
  facture: "Facture",
  échéance: "Avis d’échéance",
  cotisations: "Appel de cotisations",
  publicité: "Publicité",
};

type StepState = "pending" | "running" | "done" | "waiting";

/**
 * The agent at work on one mail: who it is, what it is about to do, then each
 * step as it happens, with what it produced right under it.
 */
export function AgentPanel({
  agent,
  email,
  run,
  vatRate,
  sources,
  onLaunch,
  onVat,
  onEdit,
  onSend,
  onSign,
  onPay,
}: {
  agent: Agent;
  email: Email;
  run: Run;
  vatRate: number;
  /** Where the AI part of each agent comes from, as the provider names it. */
  sources: { extraction: string; triage: string; paper: string };
  onLaunch: () => void;
  onVat: (rate: number) => void;
  onEdit: (reply: string) => void;
  onSend: () => void;
  onSign: () => void;
  onPay: () => void;
}) {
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
    const { extraction, outcome, triage, order, decision, paper, plan } = run;

    if (id === "parse" && paper) {
      return (
        <FactSheet
          title="Papier lu"
          source={sources.paper}
          groups={[
            {
              title: "Document",
              fields: [
                { term: "Nature", value: PAPER_KIND[paper.kind] },
                { term: "Émetteur", value: paper.issuer },
                { term: "Référence", value: paper.reference },
              ],
            },
            {
              title: "À retenir",
              fields: [
                {
                  term: "Montant",
                  value: paper.amount === null ? null : formatEuro(paper.amount),
                },
                {
                  term: "Échéance",
                  value: paper.dueOn ? formatDay(paper.dueOn) : null,
                },
                { term: "Paiement", value: paper.payment },
              ],
            },
          ]}
          confidence={paper.confidence}
        />
      );
    }

    if (id === "check" && plan) {
      return (
        <div className={`${ui.sheet} ${ui.reveal}`}>
          <div
            className={`${ui.rule} ${plan.attention ? ui.ruleEscalated : ui.ruleOk}`}
          >
            <p className={ui.ruleLabel}>Résultat : {plan.verdict}</p>
          </div>
          <ul className={styles.checks}>
            {plan.checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
        </div>
      );
    }

    if (id === "plan" && plan) {
      return (
        <div className={`${ui.sheet} ${ui.reveal}`}>
          <ul className={styles.actions}>
            {plan.actions.map((action) =>
              action.kind === "agenda" ? (
                <li key={action.title} className={styles.action}>
                  <CalendarPlus aria-hidden="true" />
                  <span>
                    <span className={styles.actionWhat}>{action.title}</span>
                    <span className={styles.actionWhere}>
                      Rappel dans l’agenda, le {formatDay(action.day)}
                    </span>
                  </span>
                </li>
              ) : action.kind === "classement" ? (
                <li key="classement" className={styles.action}>
                  <FolderInput aria-hidden="true" />
                  <span>
                    <span className={styles.actionWhat}>Classer le papier</span>
                    <span className={styles.actionWhere}>
                      Dans « {action.folder} »
                    </span>
                  </span>
                </li>
              ) : (
                <li key="archive" className={styles.action}>
                  <Archive aria-hidden="true" />
                  <span>
                    <span className={styles.actionWhat}>
                      Archiver sans suite
                    </span>
                    <span className={styles.actionWhere}>
                      Aucun rappel, aucun paiement
                    </span>
                  </span>
                </li>
              ),
            )}
          </ul>
          <div className={styles.planFoot}>
            {sent ? (
              <p className={styles.done}>
                <Check aria-hidden="true" />
                Validé par un humain, puis appliqué (simulé : rien n’a été
                ajouté à un vrai agenda).
              </p>
            ) : (
              <button
                type="button"
                className={`${ui.btn} ${ui.btnPrimary}`}
                disabled={run.status !== "awaiting"}
                onClick={onSend}
              >
                Valider et appliquer (simulé)
              </button>
            )}
          </div>
        </div>
      );
    }

    if (id === "extract" && extraction) {
      const urgency = URGENCY[extraction.request.urgency];
      return (
        <FactSheet
          title="Fiche extraite du mail"
          source={sources.extraction}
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

    if (id === "classify" && triage) {
      const tone = TONE[triage.tone];
      return (
        <FactSheet
          title="Demande classée"
          source={sources.triage}
          groups={[
            {
              title: "Client",
              fields: [
                { term: "Nom", value: triage.client.name },
                { term: "E-mail", value: triage.client.email },
                { term: "Commande", value: triage.orderNumber },
              ],
            },
            {
              title: "Demande",
              fields: [
                { term: "Sujet", value: CATEGORY[triage.category] },
                { term: "Résumé", value: triage.summary },
                {
                  term: "Ton",
                  value: <span className={tone.chip}>{tone.label}</span>,
                },
              ],
            },
          ]}
          missing={triage.missing}
          confidence={triage.confidence}
        />
      );
    }

    if (id === "lookup" && decision) {
      return (
        <FactSheet
          title={
            order ? `Commande ${order.number}` : "Aucune commande retrouvée"
          }
          source="Carnet de commandes fictif"
          groups={
            order
              ? [
                  {
                    title: "Commande",
                    fields: [
                      { term: "Client", value: order.customer },
                      { term: "Passée le", value: formatDay(order.placedOn) },
                      {
                        term: "Article",
                        value: order.items
                          .map((item) =>
                            item.quantity > 1
                              ? `${item.quantity} × ${item.label}`
                              : item.label,
                          )
                          .join(", "),
                      },
                      { term: "Montant", value: formatEuro(order.total) },
                    ],
                  },
                  {
                    title: "Livraison",
                    fields: [
                      {
                        term: "Expédiée le",
                        value: formatDay(order.shippedOn),
                      },
                      {
                        term: "Annoncée",
                        value: `au plus tard le ${formatDay(order.promisedOn)}`,
                      },
                      {
                        term: "État",
                        value: order.deliveredOn
                          ? `Livrée le ${formatDay(order.deliveredOn)}`
                          : "En cours d’acheminement",
                      },
                      {
                        term: "Suivi",
                        value: `${order.carrier}, ${order.tracking}`,
                      },
                    ],
                  },
                ]
              : []
          }
        >
          <div
            className={`${ui.rule} ${decision.escalated ? ui.ruleEscalated : ui.ruleOk}`}
          >
            <p className={ui.ruleLabel}>Règle appliquée : {decision.label}</p>
            <p>{decision.rule}</p>
          </div>
          <p className={ui.ruleNext} style={{ marginTop: 10 }}>
            {decision.next}
          </p>
        </FactSheet>
      );
    }

    if (id === "reply" && run.reply !== undefined) {
      const to = extraction?.client ?? triage?.client;
      if (!to) return null;
      const attachment =
        outcome?.kind === "quote"
          ? `${outcome.quote.number}.pdf`
          : decision
            ? supportAttachment(order, decision)
            : undefined;
      return (
        <ReplyDraft
          reply={run.reply}
          to={{ name: to.name, email: to.email }}
          subject={email.subject}
          attachment={attachment}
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
        {agent.steps.map((step, index) => {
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

      {sent && agent.id === "devis" ? (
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

      {sent && agent.id === "support" && run.decision ? (
        <p
          className={`${styles.closing} ${ui.reveal}`}
          style={{ marginTop: 20 }}
        >
          {run.decision.escalated ? (
            <CornerUpRight aria-hidden="true" />
          ) : (
            <Check aria-hidden="true" />
          )}
          <span>
            {run.decision.escalated
              ? `Le client a son accusé de réception. Le dossier est chez ${SHOP.manager}, avec la fiche et la commande : elle n’a rien à ressaisir (simulé).`
              : "Demande traitée et classée (simulé). Si le client répond, le fil revient dans la boîte."}
          </span>
        </p>
      ) : null}
    </section>
  );
}
