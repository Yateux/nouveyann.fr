import { formatDuration } from "@/demo/components/AgentSteps";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./AgentLog.module.css";
import ui from "./ui.module.css";

/** Every step taken, when, and how long it pretended to take. */
export function AgentLog({ entries }: { entries: LogEntry[] }) {
  return (
    <section className={ui.card} aria-labelledby="log-title">
      <div className={ui.cardHead}>
        <h2 id="log-title" className={ui.cardTitle}>
          Journal de l’agent
        </h2>
        <p className={ui.hint}>
          {entries.length === 0
            ? "Vide pour l’instant"
            : `${entries.length} ${entries.length > 1 ? "entrées" : "entrée"}`}
        </p>
      </div>

      {entries.length === 0 ? (
        <p className={ui.hint}>
          Chaque étape s’inscrit ici avec son heure et sa durée simulée, dès que
          l’agent est lancé.
        </p>
      ) : (
        // A table wider than a phone scrolls sideways: it must be reachable
        // with the keyboard to be scrolled.
        <div
          className={styles.scroll}
          tabIndex={0}
          role="region"
          aria-labelledby="log-title"
        >
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Heure</th>
                <th scope="col">Mail</th>
                <th scope="col">Étape</th>
                <th scope="col">Durée simulée</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className={styles.time}>{entry.time}</td>
                  <td className={styles.subject}>{entry.subject}</td>
                  <td>
                    <span
                      className={entry.duration === null ? styles.human : ""}
                    >
                      {entry.label}
                    </span>
                    {entry.detail ? (
                      <span className={styles.detail}>{entry.detail}</span>
                    ) : null}
                  </td>
                  <td className={styles.duration}>
                    {entry.duration === null ? (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className={ui.srOnly}>
                          Sans objet : action humaine
                        </span>
                      </>
                    ) : (
                      formatDuration(entry.duration)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
