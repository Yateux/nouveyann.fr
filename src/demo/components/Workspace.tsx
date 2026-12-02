"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentSteps } from "@/demo/components/AgentSteps";
import { DocumentSheet } from "@/demo/components/DocumentSheet";
import { ExtractionCard } from "@/demo/components/ExtractionCard";
import { FollowUp } from "@/demo/components/FollowUp";
import { Inbox } from "@/demo/components/Inbox";
import { ReplyDraft } from "@/demo/components/ReplyDraft";
import { simulatedDuration, STEPS } from "@/demo/lib/agent";
import { COMPANY, DEMO_TODAY, VAT_RATES } from "@/demo/lib/company";
import { formatDay, formatSlot } from "@/demo/lib/dates";
import { EMAILS } from "@/demo/lib/emails";
import { DemoExtractionProvider } from "@/demo/lib/extraction/demoProvider";
import type { ExtractionProvider } from "@/demo/lib/extraction/provider";
import { formatRate } from "@/demo/lib/money";
import { initialState, reducer } from "@/demo/lib/workspace";
import type { Email } from "@/demo/lib/types";
import styles from "./Workspace.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const now = () => new Date().toLocaleTimeString("fr-FR");

/** The whole journey, from the inbox to the paid invoice. */
export function Workspace() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  // The one place the extraction comes from. Swap the provider for one that
  // calls a model and the rest of the screen stays as it is.
  const provider = useMemo<ExtractionProvider>(
    () => new DemoExtractionProvider(),
    [],
  );
  const detail = useRef<HTMLDivElement>(null);
  // Bumped on reset and on leaving the page: a run started before it stops
  // reporting its steps.
  const generation = useRef(0);

  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );

  const email = EMAILS.find((item) => item.id === state.selected) ?? EMAILS[0]!;
  const run = state.runs[email.id]!;
  const started = run.status !== "idle";
  const current = STEPS[Math.min(run.done, STEPS.length - 1)]!;

  async function launch(target: Email) {
    const mine = generation.current;
    dispatch({ type: "start", emailId: target.id });

    for (let index = 0; index < STEPS.length; index++) {
      const duration = simulatedDuration(target.id, index);
      const [extraction] = await Promise.all([
        STEPS[index]!.id === "extract" ? provider.extract(target) : undefined,
        wait(duration),
      ]);
      if (generation.current !== mine) return;
      dispatch({
        type: "step",
        emailId: target.id,
        index,
        duration,
        time: now(),
        extraction,
      });
    }
  }

  function select(emailId: string) {
    dispatch({ type: "select", emailId });
    // On a phone the mail opens below the list: bring it into view, and the
    // keyboard with it.
    if (window.matchMedia("(max-width: 899px)").matches) {
      requestAnimationFrame(() => detail.current?.focus());
    }
  }

  function reset() {
    generation.current++;
    dispatch({ type: "reset" });
  }

  const announcement =
    run.status === "running"
      ? `Étape ${Math.min(run.done + 1, STEPS.length)} sur ${STEPS.length} : ${current.label}`
      : run.status === "awaiting"
        ? "L’agent a terminé. Le brouillon attend votre validation."
        : "";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.company}>
          {COMPANY.name} ({COMPANY.fictional})
        </p>
        <h1 className={styles.title}>
          Agent devis <span aria-hidden="true">→</span>
          <span className={ui.srOnly}>vers</span> facture
        </h1>
        <p className={styles.lede}>
          De la demande reçue par mail au devis, puis à la facture. L’agent
          prépare, vous validez : rien ne part sans votre accord. Lancez-le
          sur un des cinq mails.
        </p>
      </header>

      <main className={styles.main}>
        <section className={styles.inbox} aria-labelledby="inbox-title">
          <h2 id="inbox-title" className={styles.sectionTitle}>
            Boîte de réception
            <span className={styles.count}>{EMAILS.length} demandes</span>
          </h2>
          <Inbox
            emails={EMAILS}
            runs={state.runs}
            selected={email.id}
            onSelect={select}
          />
        </section>

        <div
          ref={detail}
          className={styles.detail}
          tabIndex={-1}
          aria-label={`Demande de ${email.from.name}`}
        >
          <article className={ui.card}>
            <div className={styles.mailHead}>
              <h2 className={styles.mailSubject}>{email.subject}</h2>
              <p className={styles.mailFrom}>
                De {email.from.name} &lt;{email.from.email}&gt;, reçu le{" "}
                {formatDay(DEMO_TODAY)} à {email.receivedAt}
              </p>
            </div>
            <p className={styles.mailBody}>{email.body}</p>
          </article>

          <section className={ui.card} aria-labelledby="agent-title">
            <div className={styles.agentTop}>
              <h2 id="agent-title" className={ui.cardTitle}>
                Agent
              </h2>
              <button
                type="button"
                className={`${ui.btn} ${ui.btnPrimary}`}
                disabled={started}
                onClick={() => launch(email)}
              >
                {run.status === "idle"
                  ? "Lancer l’agent"
                  : run.status === "running"
                    ? "Agent en cours…"
                    : "Agent terminé"}
              </button>
            </div>

            <p className={ui.srOnly} role="status" aria-live="polite">
              {announcement}
            </p>

            <div className={styles.agentBody}>
              {started ? (
                <AgentSteps run={run} />
              ) : (
                <p className={ui.hint}>
                  L’agent lit le mail, en extrait la demande, calcule le devis
                  et prépare la réponse. Il s’arrête avant l’envoi.
                </p>
              )}
            </div>

            <div className={styles.settings}>
              <label className={styles.setting}>
                TVA des prochains devis
                <select
                  className={styles.select}
                  value={state.vatRate}
                  onChange={(event) =>
                    dispatch({ type: "vat", rate: Number(event.target.value) })
                  }
                >
                  {VAT_RATES.map((rate) => (
                    <option key={rate} value={rate}>
                      {formatRate(rate)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className={styles.linkBtn} onClick={reset}>
                Réinitialiser la démo
              </button>
            </div>
          </section>

          {run.extraction ? (
            <ExtractionCard extraction={run.extraction} source={provider.name} />
          ) : null}

          {run.extraction && run.outcome?.kind === "quote" ? (
            <DocumentSheet
              kind="Devis"
              number={run.outcome.quote.number}
              status={
                run.status === "signed" || run.status === "paid"
                  ? { label: "Signé", className: `${ui.chip} ${ui.chipOk}` }
                  : run.status === "sent"
                    ? {
                        label: "Envoyé",
                        className: `${ui.chip} ${ui.chipAccent}`,
                      }
                    : { label: "Brouillon", className: ui.chip }
              }
              meta={[
                {
                  term: "Date",
                  value: formatDay(run.outcome.quote.issuedOn),
                },
                {
                  term: "Validité",
                  value: `${run.outcome.quote.validityDays} jours, jusqu’au ${formatDay(run.outcome.quote.validUntil)}`,
                },
              ]}
              client={run.extraction.client}
              lines={run.outcome.quote.lines}
              totals={run.outcome.quote.totals}
              note={run.outcome.quote.note}
              mentions={[
                "Prix issus d’une grille fictive. Devis gratuit, sans valeur contractuelle : démonstration.",
              ]}
            />
          ) : null}

          {run.outcome?.kind === "visit" ? (
            <section
              className={`${ui.card} ${ui.reveal}`}
              aria-labelledby="visit-title"
            >
              <div className={ui.cardHead}>
                <h3 id="visit-title" className={ui.cardTitle}>
                  Devis sur visite
                </h3>
                <span className={`${ui.chip} ${ui.chipAccent}`}>
                  Rendez-vous proposé
                </span>
              </div>
              <div className={styles.visit}>
                <p>{run.outcome.appointment.reason}</p>
                <p className={ui.hint}>
                  Aucun prix n’est avancé : l’agent propose deux créneaux.
                </p>
                <ul className={styles.slots}>
                  {run.outcome.appointment.slots.map((slot) => (
                    <li key={slot.day} className={styles.slot}>
                      {formatSlot(slot)}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {run.extraction && run.reply !== undefined ? (
            <ReplyDraft
              key={email.id}
              reply={run.reply}
              recipient={run.extraction.client.name}
              status={run.status}
              onChange={(reply) =>
                dispatch({ type: "edit", emailId: email.id, reply })
              }
              onSend={() =>
                dispatch({ type: "send", emailId: email.id, time: now() })
              }
            />
          ) : null}

          {run.status === "sent" ||
          run.status === "signed" ||
          run.status === "paid" ? (
            <FollowUp
              run={run}
              sentOn={DEMO_TODAY}
              onSign={() =>
                dispatch({ type: "sign", emailId: email.id, time: now() })
              }
              onPay={() =>
                dispatch({ type: "pay", emailId: email.id, time: now() })
              }
            />
          ) : null}
        </div>
      </main>

      <div className={styles.log}>
        <AgentLog entries={state.log} />
      </div>
    </div>
  );
}
