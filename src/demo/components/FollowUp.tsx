import { Check } from "lucide-react";
import { DocumentSheet } from "@/demo/components/DocumentSheet";
import { formatDay } from "@/demo/lib/dates";
import { invoiceMentions } from "@/demo/lib/invoice";
import {
  INVOICE_REMINDER_DAYS,
  invoiceReminderDay,
  QUOTE_REMINDER_DAYS,
  quoteReminderDay,
} from "@/demo/lib/reminders";
import type { Run } from "@/demo/lib/workspace";
import styles from "./FollowUp.module.css";
import ui from "./ui.module.css";

function Reminder({
  name,
  when,
  cancelled,
}: {
  name: string;
  when: string;
  cancelled?: string;
}) {
  return (
    <li className={`${styles.reminder} ${cancelled ? styles.cancelled : ""}`}>
      <span>
        <span className={styles.reminderName}>{name}</span>
        <br />
        <span className={styles.reminderWhen}>{when}</span>
      </span>
      {cancelled ? (
        <span className={`${ui.chip} ${ui.chipOk}`}>{cancelled}</span>
      ) : (
        <span className={`${ui.chip} ${ui.chipAccent}`}>Programmée</span>
      )}
    </li>
  );
}

/**
 * What follows a sent quote: the signature, the invoice, the reminders and
 * the payment. All of it simulated, each step set off by a button.
 */
export function FollowUp({
  run,
  sentOn,
  onSign,
  onPay,
}: {
  run: Run;
  sentOn: string;
  onSign: () => void;
  onPay: () => void;
}) {
  const { outcome, extraction, invoice } = run;
  if (!outcome || !extraction) return null;

  if (outcome.kind === "visit") {
    return (
      <section className={`${styles.next} ${ui.reveal}`} aria-labelledby="next-title">
        <div className={ui.cardHead}>
          <h4 id="next-title" className={ui.cardTitle}>
            La suite (simulée)
          </h4>
        </div>
        <p>
          La proposition de rendez-vous est partie. Le devis sera établi après
          la visite : pour cette demande, le parcours de la démo s’arrête ici.
        </p>
      </section>
    );
  }

  const signed = run.status === "signed" || run.status === "paid";
  const paid = run.status === "paid";

  return (
    <section className={`${styles.next} ${ui.reveal}`} aria-labelledby="next-title">
      <div className={ui.cardHead}>
        <h4 id="next-title" className={ui.cardTitle}>
          La suite (simulée)
        </h4>
        <p className={ui.hint}>
          Devis {outcome.quote.number} envoyé le {formatDay(sentOn)}
        </p>
      </div>

      <div className={styles.stack}>
        <div>
          <h5 className={ui.srOnly}>Relances programmées</h5>
          <ul className={styles.reminders}>
            <Reminder
              name={`Relance du devis non signé, à J+${QUOTE_REMINDER_DAYS}`}
              when={`Le ${formatDay(quoteReminderDay(sentOn))}`}
              cancelled={signed ? "Annulée : devis signé" : undefined}
            />
            {invoice ? (
              <Reminder
                name={`Relance de la facture impayée, à J+${INVOICE_REMINDER_DAYS}`}
                when={`Le ${formatDay(invoiceReminderDay(invoice.issuedOn))}`}
                cancelled={paid ? "Annulée : facture payée" : undefined}
              />
            ) : null}
          </ul>
        </div>

        {!signed ? (
          <div className={ui.actions}>
            <button
              type="button"
              className={`${ui.btn} ${ui.btnPrimary}`}
              onClick={onSign}
            >
              Le client a signé
            </button>
            <p className={ui.hint}>
              La signature émet la facture, avec le numéro suivant de la série.
            </p>
          </div>
        ) : null}

        {invoice ? (
          <>
            <DocumentSheet
              kind="Facture"
              number={invoice.number}
              status={
                paid
                  ? { label: "Payée", className: `${ui.chip} ${ui.chipOk}` }
                  : {
                      label: "En attente de paiement",
                      className: `${ui.chip} ${ui.chipWarn}`,
                    }
              }
              meta={[
                { term: "Date d’émission", value: formatDay(invoice.issuedOn) },
                { term: "Échéance", value: formatDay(invoice.dueOn) },
                { term: "Devis", value: invoice.quoteNumber },
              ]}
              client={extraction.client}
              lines={invoice.lines}
              totals={invoice.totals}
              mentions={invoiceMentions(invoice)}
            />

            <p className={styles.facturx}>
              Prête pour la facture électronique (Factur-X), non générée dans la
              démo.
            </p>

            {paid ? (
              <p className={styles.paid}>
                <Check aria-hidden="true" />
                Paiement reçu (simulé). Le dossier est clos.
              </p>
            ) : (
              <div className={ui.actions}>
                <button
                  type="button"
                  className={`${ui.btn} ${ui.btnPrimary}`}
                  onClick={onPay}
                >
                  Simuler le paiement
                </button>
              </div>
            )}
          </>
        ) : null}
      </div>
    </section>
  );
}
