import { STEPS } from "@/demo/lib/agent";
import type { Run } from "@/demo/lib/workspace";
import styles from "./AgentSteps.module.css";
import ui from "./ui.module.css";

export function formatDuration(ms: number): string {
  return `${(ms / 1000).toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} s`;
}

/**
 * The steps of the agent, shown one at a time: those done, with how long each
 * pretended to take, then the one in progress.
 */
export function AgentSteps({ run }: { run: Run }) {
  const shown = STEPS.slice(
    0,
    run.status === "running" ? run.done + 1 : run.done,
  );

  return (
    <ol className={styles.list}>
      {shown.map((step, index) => {
        const done = index < run.done;
        // The last step is a state, not a task: it holds until a human acts.
        const waiting = done && step.id === "await" && run.status === "awaiting";
        const validated = done && step.id === "await" && !waiting;
        const state = waiting ? "waiting" : done ? "done" : "running";

        return (
          <li key={step.id} className={`${styles.step} ${styles[state]}`}>
            <span className={styles.icon} aria-hidden="true">
              {state === "done" ? "✓" : state === "waiting" ? "⏸" : ""}
            </span>
            <span className={styles.label}>
              {validated ? "Validé par un humain" : step.label}
              <span className={ui.srOnly}>
                {state === "done"
                  ? " : terminé"
                  : state === "waiting"
                    ? " : votre accord est attendu"
                    : " : en cours"}
              </span>
            </span>
            <span className={styles.duration}>
              {done ? formatDuration(run.durations[index] ?? 0) : "…"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
