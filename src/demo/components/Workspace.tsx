"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentPanel } from "@/demo/components/AgentPanel";
import { MailList } from "@/demo/components/MailList";
import { simulatedDuration } from "@/demo/lib/agent";
import { AGENT_LIST, AGENTS, type Agent } from "@/demo/lib/agents";
import { DEMO_TODAY } from "@/demo/lib/company";
import { formatDay } from "@/demo/lib/dates";
import { DemoExtractionProvider } from "@/demo/lib/extraction/demoProvider";
import type { ExtractionProvider } from "@/demo/lib/extraction/provider";
import { initials } from "@/demo/lib/format";
import {
  DemoTriageProvider,
  type TriageProvider,
} from "@/demo/lib/support/provider";
import { initialState, reducer } from "@/demo/lib/workspace";
import type { Email } from "@/demo/lib/types";
import styles from "./Workspace.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const now = () => new Date().toLocaleTimeString("fr-FR");

/** The demo: pick an agent, open a mail of its inbox, watch it work. */
export function Workspace() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  // The two places an AI would be called. Swap a provider for one that calls
  // a model and the rest of the screen stays as it is.
  const providers = useMemo<{
    extraction: ExtractionProvider;
    triage: TriageProvider;
  }>(
    () => ({
      extraction: new DemoExtractionProvider(),
      triage: new DemoTriageProvider(),
    }),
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

  const agent = AGENTS[state.agent];
  const email =
    agent.emails.find((item) => item.id === state.selected[agent.id]) ??
    agent.emails[0]!;
  const run = state.runs[email.id]!;

  async function launch(owner: Agent, target: Email) {
    const mine = generation.current;
    dispatch({ type: "start", emailId: target.id });

    for (let index = 0; index < owner.steps.length; index++) {
      const step = owner.steps[index]!;
      const duration = simulatedDuration(target.id, index);
      const [extraction, triage] = await Promise.all([
        step.id === "extract"
          ? providers.extraction.extract(target)
          : undefined,
        step.id === "classify" ? providers.triage.triage(target) : undefined,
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
        triage,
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

  const step = agent.steps[Math.min(run.done, agent.steps.length - 1)]!;
  const announcement =
    run.status === "running"
      ? `Étape ${Math.min(run.done + 1, agent.steps.length)} sur ${agent.steps.length} : ${step.label}`
      : run.status === "awaiting"
        ? "L’agent a terminé. Le brouillon attend votre validation."
        : "";

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>L’agent prépare, vous validez.</h1>
        <p className={styles.lede}>
          Deux agents à essayer, chacun sur la boîte mail d’une entreprise
          fictive. Ouvrez un message, lancez l’agent : il lit, prépare la
          réponse et s’arrête avant l’envoi.
        </p>
      </header>

      <div role="tablist" aria-label="Agent à essayer" className={styles.agents}>
        {AGENT_LIST.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`agent-tab-${item.id}`}
            aria-selected={item.id === agent.id}
            aria-controls="mailbox"
            className={styles.agentTab}
            onClick={() => dispatch({ type: "agent", agent: item.id })}
          >
            <span className={styles.agentName}>{item.name}</span>
            <span className={styles.agentFor}>
              {item.company.name} · {item.company.activity.toLowerCase()}
            </span>
          </button>
        ))}
      </div>

      <div
        id="mailbox"
        role="tabpanel"
        aria-labelledby={`agent-tab-${agent.id}`}
        className={styles.app}
      >
        <div className={styles.bar}>
          <div className={styles.owner}>
            <span className={styles.ownerMark} aria-hidden="true">
              {initials(agent.company.name)}
            </span>
            <div>
              <p className={styles.ownerName}>
                {agent.company.name} ({agent.company.fictional})
              </p>
              <p className={styles.ownerMail}>{agent.company.email}</p>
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
                {agent.emails.length} messages
              </span>
            </h2>
            <MailList
              emails={agent.emails}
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
                    à {agent.company.email} · {formatDay(DEMO_TODAY)},{" "}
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
              agent={agent}
              email={email}
              run={run}
              vatRate={state.vatRate}
              sources={{
                extraction: providers.extraction.name,
                triage: providers.triage.name,
              }}
              onLaunch={() => launch(agent, email)}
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
