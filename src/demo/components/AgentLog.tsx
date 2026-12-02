"use client";

import { useId, useState } from "react";
import { ChevronDown, ScrollText, UserCheck } from "lucide-react";
import { formatDuration } from "@/demo/lib/format";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./AgentLog.module.css";
import ui from "./ui.module.css";

/**
 * The log of the agent, behind a bar: closed, it says how many actions were
 * recorded; open, it lists each one with its time and how long it took.
 */
export function AgentLog({ entries }: { entries: LogEntry[] }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const count = entries.length;

  return (
    <section
      className={styles.journal}
      data-open={open ? "" : undefined}
      aria-label="Journal de l’agent"
    >
      <button
        type="button"
        className={styles.bar}
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.icon} aria-hidden="true">
          <ScrollText />
          {count > 0 ? (
            <span key={count} className={styles.count}>
              {count}
            </span>
          ) : null}
        </span>
        <span>
          <span className={styles.title}>Journal de l’agent</span>
          <span className={styles.sub}>
            {count === 0
              ? "Tout ce que fait l’agent s’y inscrit, à la seconde près."
              : `${count} ${count > 1 ? "actions tracées" : "action tracée"} : qui a fait quoi, et quand.`}
          </span>
        </span>
        <span className={styles.toggle}>
          {open ? "Masquer" : "Afficher"}
          <ChevronDown aria-hidden="true" />
        </span>
      </button>

      {open ? (
        <div id={panel} className={styles.panel}>
          <p className={styles.about}>
            En production, cette trace sert à vérifier après coup ce que
            l’agent a fait, et pourquoi : chaque étape y est, ainsi que
            chacune de vos validations.
          </p>

          {count === 0 ? (
            <p className={ui.hint} style={{ paddingBottom: 12 }}>
              Rien pour l’instant : lancez l’agent, ses étapes s’inscriront
              ici au fur et à mesure.
            </p>
          ) : (
            <ol className={styles.entries}>
              {entries.map((entry, index) => (
                <li key={entry.id} className={styles.entry}>
                  <span className={styles.time}>
                    <span className={ui.srOnly}>À </span>
                    {entry.time}
                  </span>
                  <span>
                    <span className={styles.label}>{entry.label}</span>
                    {entry.detail ? (
                      <span className={styles.detail}>{entry.detail}</span>
                    ) : null}
                    {/* What it was about, said once per run of entries. */}
                    {entries[index - 1]?.subject === entry.subject ? null : (
                      <span className={styles.detail}>« {entry.subject} »</span>
                    )}
                  </span>
                  {entry.duration === null ? (
                    <span className={styles.human}>
                      <UserCheck aria-hidden="true" />
                      Humain
                    </span>
                  ) : (
                    <span className={styles.duration}>
                      <span className={ui.srOnly}>Durée simulée : </span>
                      {formatDuration(entry.duration)}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : null}
    </section>
  );
}
