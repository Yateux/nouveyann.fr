import { STATUS_LABELS, type Run, type RunStatus } from "@/demo/lib/workspace";
import type { Email } from "@/demo/lib/types";
import styles from "./Inbox.module.css";
import ui from "./ui.module.css";

const CHIP: Record<RunStatus, string> = {
  idle: ui.chip,
  running: `${ui.chip} ${ui.chipAccent}`,
  awaiting: `${ui.chip} ${ui.chipWarn}`,
  sent: `${ui.chip} ${ui.chipAccent}`,
  signed: `${ui.chip} ${ui.chipAccent}`,
  paid: `${ui.chip} ${ui.chipOk}`,
};

export function Inbox({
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
        const status = runs[email.id]?.status ?? "idle";
        return (
          <li key={email.id}>
            <button
              type="button"
              className={styles.item}
              aria-current={email.id === selected ? "true" : undefined}
              onClick={() => onSelect(email.id)}
            >
              <span className={styles.top}>
                <span className={styles.from}>{email.from.name}</span>
                <span className={styles.time}>
                  <span className={ui.srOnly}>reçu à </span>
                  {email.receivedAt}
                </span>
              </span>
              <span className={styles.subject}>{email.subject}</span>
              <span className={styles.status}>
                <span className={ui.srOnly}>État : </span>
                <span className={CHIP[status]}>{STATUS_LABELS[status]}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
