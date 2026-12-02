"use client";

import { useEffect, useRef, useState } from "react";
import type { RunStatus } from "@/demo/lib/workspace";
import styles from "./ReplyDraft.module.css";
import ui from "./ui.module.css";

/**
 * The draft answer and the one gate of the journey: nothing leaves until a
 * human has read it, changed it if needed, and said so.
 */
export function ReplyDraft({
  reply,
  recipient,
  status,
  onChange,
  onSend,
}: {
  reply: string;
  recipient: string;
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
    <section className={`${ui.card} ${ui.reveal}`} aria-labelledby="reply-title">
      <div className={ui.cardHead}>
        <h3 id="reply-title" className={ui.cardTitle}>
          Brouillon de réponse
        </h3>
        <p className={ui.hint}>Rédigé par un template, à partir de la fiche</p>
      </div>

      <label htmlFor="reply-text" className={styles.label}>
        Message à {recipient}
      </label>
      <textarea
        id="reply-text"
        ref={field}
        className={styles.text}
        rows={Math.min(22, reply.split("\n").length + 3)}
        value={reply}
        readOnly={!editing || !awaiting}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className={styles.foot}>
        {sent ? (
          <p className={styles.sent}>
            <span aria-hidden="true">✓</span>
            Validé par un humain, puis envoyé (simulé : aucun mail n’est parti).
          </p>
        ) : (
          <>
            <div className={ui.actions}>
              <button
                type="button"
                className={ui.btn}
                disabled={!awaiting}
                aria-pressed={editing}
                onClick={() => setEditing((value) => !value)}
              >
                {editing ? "Terminer la modification" : "Modifier"}
              </button>
              <button
                type="button"
                className={`${ui.btn} ${ui.btnPrimary}`}
                disabled={!awaiting}
                onClick={() => {
                  setEditing(false);
                  onSend();
                }}
              >
                Valider et envoyer (simulé)
              </button>
            </div>
            <p className={ui.hint}>
              Validation humaine obligatoire : l’agent n’envoie rien de
              lui-même.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
