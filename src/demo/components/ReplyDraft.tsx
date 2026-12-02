"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Paperclip } from "lucide-react";
import type { RunStatus } from "@/demo/lib/workspace";
import styles from "./ReplyDraft.module.css";
import ui from "./ui.module.css";

/**
 * The draft answer, laid out as a mail about to leave, and the one gate of
 * the journey: nothing is sent until a human has read it, changed it if
 * needed, and said so.
 */
export function ReplyDraft({
  reply,
  to,
  subject,
  attachment,
  status,
  onChange,
  onSend,
}: {
  reply: string;
  to: { name: string; email: string };
  subject: string;
  attachment?: string;
  status: RunStatus;
  onChange: (reply: string) => void;
  onSend: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const awaiting = status === "awaiting";
  const sent = status !== "running" && status !== "awaiting";

  useEffect(() => {
    if (editing) field.current?.focus();
  }, [editing]);

  return (
    <div className={`${styles.composer} ${ui.reveal}`}>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>À</dt>
          <dd>
            {to.name} &lt;{to.email}&gt;
          </dd>
        </div>
        <div className={styles.row}>
          <dt>Objet</dt>
          <dd>Re: {subject}</dd>
        </div>
        {attachment ? (
          <div className={styles.row}>
            <dt>Joint</dt>
            <dd>
              <span className={styles.attachment}>
                <Paperclip aria-hidden="true" />
                {attachment}
              </span>
              <span className={styles.simulated}>simulé</span>
            </dd>
          </div>
        ) : null}
      </dl>

      <label htmlFor="reply-text" className={ui.srOnly}>
        Texte de la réponse à {to.name}
      </label>
      <textarea
        id="reply-text"
        ref={field}
        className={styles.text}
        rows={Math.min(20, reply.split("\n").length + 2)}
        value={reply}
        readOnly={!editing || !awaiting}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className={styles.foot}>
        {sent ? (
          <p className={styles.sent}>
            <Check aria-hidden="true" />
            Validé par un humain, puis envoyé (simulé : aucun mail n’est parti).
          </p>
        ) : (
          <div className={ui.actions}>
            <button
              type="button"
              className={`${ui.btn} ${ui.btnPrimary}`}
              disabled={!awaiting}
              onClick={() => {
                setEditing(false);
                onSend();
              }}
            >
              Valider et envoyer
              <span className={styles.wide}> (simulé)</span>
            </button>
            <button
              type="button"
              className={ui.btn}
              disabled={!awaiting}
              aria-pressed={editing}
              onClick={() => setEditing((value) => !value)}
            >
              {editing ? "Terminer la modification" : "Modifier"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
