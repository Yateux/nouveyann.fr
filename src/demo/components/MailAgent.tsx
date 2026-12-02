"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentTabs } from "@/demo/components/AgentTabs";
import { AgentPanel } from "@/demo/components/AgentPanel";
import { MailList } from "@/demo/components/MailList";
import { simulatedDuration } from "@/demo/lib/agent";
import { AGENTS, QUOTE_STEPS } from "@/demo/lib/agents";
import { COMPANY, DEMO_TODAY } from "@/demo/lib/company";
import { EMAILS } from "@/demo/lib/emails";
import { formatDay } from "@/demo/lib/dates";
import { DemoExtractionProvider } from "@/demo/lib/extraction/demoProvider";
import type { ExtractionProvider } from "@/demo/lib/extraction/provider";
import { initials } from "@/demo/lib/format";
import { initialState, reducer } from "@/demo/lib/workspace";
import type { Email } from "@/demo/lib/types";
import styles from "./MailAgent.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const now = () => new Date().toLocaleTimeString("fr-FR");

/** The quote agent on its inbox: open a mail, launch the agent, watch it work. */
export function MailAgent() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  // The one place an AI would be called. Swap the provider for one that
  // calls a model and the rest of the screen stays as it is.
  const provider = useMemo<ExtractionProvider>(
    () => new DemoExtractionProvider(),
    [],
  );
  const reader = useRef<HTMLDivElement>(null);
  // Bumped on reset and on leaving the page: a run started before it stops
  // reporting its steps.
  const generation = useRef(0);

  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );

  const agent = AGENTS.devis;
  const email = EMAILS.find((item) => item.id === state.selected) ?? EMAILS[0]!;
  const run = state.runs[email.id]!;

  async function launch(target: Email) {
    const mine = generation.current;
    dispatch({ type: "start", emailId: target.id });

    for (let index = 0; index < QUOTE_STEPS.length; index++) {
      const duration = simulatedDuration(target.id, index);
      const [extraction] = await Promise.all([
        QUOTE_STEPS[index]!.id === "extract"
          ? provider.extract(target)
          : undefined,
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
      requestAnimationFrame(() => reader.current?.focus());
    }
  }

  function reset() {
    generation.current++;
    dispatch({ type: "reset" });
  }

  const step = QUOTE_STEPS[Math.min(run.done, QUOTE_STEPS.length - 1)]!;
  const announcement =
    run.status === "running"
      ? `Étape ${Math.min(run.done + 1, QUOTE_STEPS.length)} sur ${QUOTE_STEPS.length} : ${step.label}`
      : run.status === "awaiting"
        ? "L’agent a terminé. Sa proposition attend votre validation."
        : "";

  return (
    <div>
      <AgentTabs current={agent.id} />

      <div className={styles.app}>
        <div className={styles.bar}>
          <div className={styles.owner}>
            <span className={styles.ownerMark} aria-hidden="true">
              {initials(agent.company.name)}
            </span>
            <div>
              <p className={styles.ownerName}>
                {agent.company.name} ({agent.company.fictional})
              </p>
              <p className={styles.ownerMail}>{COMPANY.email}</p>
            </div>
          </div>
          <button type="button" className={styles.reset} onClick={reset}>
            Réinitialiser la démo
          </button>
        </div>

        <div className={styles.body}>
          <section className={styles.list} aria-labelledby="inbox-title">
            <h2 id="inbox-title" className={styles.listHead}>
              Boîte de réception
              <span className={styles.count}>
                {EMAILS.length} messages
              </span>
            </h2>
            <MailList
              emails={EMAILS}
              runs={state.runs}
              selected={email.id}
              onSelect={select}
            />
          </section>

          <div
            ref={reader}
            className={styles.reader}
            tabIndex={-1}
            aria-label={`Message de ${email.from.name}`}
          >
            <article>
              <h2 className={styles.subject}>{email.subject}</h2>
              <div className={styles.sender}>
                <span className={styles.avatar} aria-hidden="true">
                  {initials(email.from.name)}
                </span>
                <div>
                  <p className={styles.senderName}>
                    {email.from.name}{" "}
                    <span className={styles.senderMail}>
                      &lt;{email.from.email}&gt;
                    </span>
                  </p>
                  <p className={styles.senderMeta}>
                    à {COMPANY.email} · {formatDay(DEMO_TODAY)},{" "}
                    {email.receivedAt}
                  </p>
                </div>
              </div>
              <p className={styles.mailBody}>{email.body}</p>
            </article>

            <p className={ui.srOnly} role="status" aria-live="polite">
              {announcement}
            </p>

            <AgentPanel
              key={email.id}
              email={email}
              run={run}
              vatRate={state.vatRate}
              source={provider.name}
              onLaunch={() => launch(email)}
              onVat={(rate) => dispatch({ type: "vat", rate })}
              onEdit={(reply) =>
                dispatch({ type: "edit", emailId: email.id, reply })
              }
              onSend={() =>
                dispatch({ type: "send", emailId: email.id, time: now() })
              }
              onSign={() =>
                dispatch({ type: "sign", emailId: email.id, time: now() })
              }
              onPay={() =>
                dispatch({ type: "pay", emailId: email.id, time: now() })
              }
            />
          </div>
        </div>
      </div>

      <div className={styles.log}>
        <AgentLog entries={state.log} />
      </div>
    </div>
  );
}
