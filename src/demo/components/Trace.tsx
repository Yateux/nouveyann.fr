import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { formatDuration } from "@/demo/lib/format";
import panel from "./AgentPanel.module.css";
import styles from "./Trace.module.css";
import ui from "./ui.module.css";

export type TraceStep = {
  label: string;
  /** Who does this step: the model, or plain code. */
  who: "IA" | "Code";
  explain: string;
  /** What the step produced, shown once it is done. */
  detail?: ReactNode;
};

/**
 * What happens under one answer: the steps in order, who does each, and what
 * each one produced. Same rail as the quote agent.
 */
export function Trace({
  steps,
  done,
  running,
  durations,
}: {
  steps: TraceStep[];
  /** How many steps are done. */
  done: number;
  running: boolean;
  durations: number[];
}) {
  return (
    <ol className={panel.steps} style={{ marginTop: 0 }}>
      {steps.map((step, index) => {
        const state =
          index < done
            ? "done"
            : running && index === done
              ? "running"
              : "pending";
        return (
          <li key={step.label} className={panel.step} data-state={state}>
            <span className={panel.point} aria-hidden="true">
              {state === "done" ? (
                <Check strokeWidth={3} />
              ) : (
                <span>{index + 1}</span>
              )}
            </span>
            <div>
              <div className={panel.line}>
                <div className={styles.head}>
                  <h4 className={panel.label}>
                    {step.label}
                    <span className={ui.srOnly}>
                      {state === "done"
                        ? " : terminé"
                        : state === "running"
                          ? " : en cours"
                          : " : à venir"}
                    </span>
                  </h4>
                  <span
                    className={`${styles.who} ${step.who === "IA" ? styles.whoAi : ""}`}
                  >
                    <span className={ui.srOnly}>Fait par : </span>
                    {step.who}
                  </span>
                </div>
                {index < done ? (
                  <span className={panel.duration}>
                    {formatDuration(durations[index] ?? 0)}
                  </span>
                ) : null}
              </div>
              <p className={panel.explain}>{step.explain}</p>
              {state === "done" && step.detail ? (
                <div className={`${styles.detail} ${ui.reveal}`}>
                  {step.detail}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
