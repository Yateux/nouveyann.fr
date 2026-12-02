import { initials, snippet } from "@/demo/lib/format";
import type { Email } from "@/demo/lib/types";
import { statusLabel, type Run, type RunStatus } from "@/demo/lib/workspace";
import styles from "./MailList.module.css";
import ui from "./ui.module.css";

const CHIP: Record<RunStatus, string> = {
  idle: ui.chip,
  running: ui.chip,
  awaiting: `${ui.chip} ${ui.chipWarn}`,
  sent: `${ui.chip} ${ui.chipOk}`,
  signed: `${ui.chip} ${ui.chipOk}`,
  paid: `${ui.chip} ${ui.chipOk}`,
};

/** The list of a mailbox: who, when, about what, and where the agent is. */
export function MailList({
  emails,
  runs,
  selected,
  onSelect,
}: {
  emails: Email[];
  runs: Record<string, Run>;
  selected: string;
  onSelect: (emailId: string) => void;
}) {
  return (
    <ul className={styles.list}>
      {emails.map((email) => {
        const run = runs[email.id];
        const label = run ? statusLabel(run) : null;
        const unread = !run?.opened;

        return (
          <li key={email.id}>
            <button
              type="button"
              className={`${styles.row} ${unread ? styles.unread : ""}`}
              aria-current={email.id === selected ? "true" : undefined}
              onClick={() => onSelect(email.id)}
            >
              <span className={styles.avatar} aria-hidden="true">
                {initials(email.from.name)}
              </span>
              <span className={styles.main}>
                <span className={styles.top}>
                  <span className={styles.from}>
                    {unread ? <span className={ui.srOnly}>Non lu : </span> : null}
                    {email.from.name}
                  </span>
                  <span className={styles.time}>
                    {unread ? (
                      <span className={styles.dot} aria-hidden="true" />
                    ) : null}
                    <span className={ui.srOnly}>reçu à </span>
                    {email.receivedAt}
                  </span>
                </span>
                <span className={styles.subject}>{email.subject}</span>
                <span className={styles.snippet}>{snippet(email.body)}</span>
                {label ? (
                  <span className={styles.status}>
                    <span className={ui.srOnly}>Agent : </span>
                    <span className={CHIP[run!.status]}>{label}</span>
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
