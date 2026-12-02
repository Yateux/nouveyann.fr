import { formatDuration } from "@/demo/lib/format";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./AgentLog.module.css";
import ui from "./ui.module.css";

/** Every step taken, when, and how long it pretended to take. */
export function AgentLog({ entries }: { entries: LogEntry[] }) {
  return (
    <section aria-labelledby="log-title">
      <div className={ui.cardHead}>
        <h2 id="log-title" className={styles.title}>
          Journal de l’agent
        </h2>
        <p className={ui.hint}>
          {entries.length === 0
            ? "Vide pour l’instant"
            : `${entries.length} ${entries.length > 1 ? "entrées" : "entrée"}`}
        </p>
      </div>

      <p className={styles.about}>
        Chaque action de l’agent est horodatée. En production, c’est cette
        trace qui permet de vérifier après coup ce qu’il a fait, et pourquoi.
      </p>

      {entries.length === 0 ? (
        <p className={ui.hint}>
          Lancez un agent : ses étapes s’inscrivent ici au fur et à mesure.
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
                <th scope="col">Demande</th>
                <th scope="col">Étape</th>
                <th scope="col">Durée simulée</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className={styles.time}>{entry.time}</td>
                  <td className={styles.subject}>
                    {entry.subject}
                    <span className={styles.detail}>{entry.agent}</span>
                  </td>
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
