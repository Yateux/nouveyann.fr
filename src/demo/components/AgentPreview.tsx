import type { CSSProperties } from "react";
import { ArrowRight, Check, Mic } from "lucide-react";
import type { Surface } from "@/demo/lib/agents";
import styles from "./AgentPreview.module.css";

const row = (start: number, span = 1) =>
  ({ gridRow: `${start} / span ${span}` }) as CSSProperties;

/** The week of the voice preview: where each block sits, day by day. */
const WEEK: { start: number; span?: number; ghost?: boolean }[][] = [
  [{ start: 1, span: 2 }, { start: 4 }],
  [{ start: 1 }, { start: 3 }, { start: 5 }],
  [{ start: 2, span: 2 }, { start: 5 }],
  [{ start: 1 }, { start: 4 }, { start: 5, ghost: true }],
  [{ start: 2 }, { start: 4, span: 2 }],
];

/** A small drawing of the screen an agent works in. */
export function AgentPreview({ surface }: { surface: Surface }) {
  return (
    <div className={styles.frame} aria-hidden="true">
      {surface === "mail" ? (
        <div className={`${styles.window} ${styles.mail}`}>
          <div className={styles.mailList}>
            {[true, false, false, false, false].map((on, index) => (
              <div
                key={index}
                className={styles.mailRow}
                data-on={on ? "" : undefined}
              >
                <span className={styles.dot} />
                <span className={styles.lines}>
                  <span className={styles.bar} style={{ width: "70%" }} />
                  <span className={styles.bar} style={{ width: "95%" }} />
                </span>
              </div>
            ))}
          </div>
          <div className={styles.mailBody}>
            <span className={styles.strong}>Fuite sous l’évier, urgent</span>
            <span className={styles.lines}>
              <span className={styles.bar} style={{ width: "92%" }} />
              <span className={styles.bar} style={{ width: "64%" }} />
            </span>
            <div className={styles.quote}>
              <span className={styles.quoteRow}>
                <span className={styles.strong}>Devis DEV-2027-0001</span>
                <span>198,00 €</span>
              </span>
              <span className={styles.quoteRow}>
                <span className={styles.muted}>Brouillon de réponse prêt</span>
                <span className={styles.chip}>
                  <Check strokeWidth={3} />
                  Valider
                </span>
              </span>
            </div>
          </div>
        </div>
      ) : surface === "site" ? (
        <div className={`${styles.window} ${styles.site}`}>
          <div className={styles.siteBar}>
            <i />
            <i />
            <i />
          </div>
          <div className={styles.siteBody}>
            {Array.from({ length: 6 }, (_, index) => (
              <span key={index} className={styles.tile} />
            ))}
            <div className={styles.chat}>
              <span className={`${styles.bubble} ${styles.bubbleMe}`}>
                Où est ma commande ?
              </span>
              <span className={styles.bubble}>
                Expédiée le 30 décembre, elle a 5 jours de retard.
              </span>
              <span className={`${styles.chip} ${styles.chipLine}`}>
                Suivre mon colis
                <ArrowRight />
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className={`${styles.window} ${styles.voice}`}>
          <div className={styles.week}>
            {WEEK.map((day, index) => (
              <div key={index} className={styles.day}>
                {day.map((slot) => (
                  <span
                    key={slot.start}
                    className={`${styles.slot} ${slot.ghost ? styles.slotGhost : ""}`}
                    style={row(slot.start, slot.span)}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className={styles.speak}>
            <span className={styles.mic}>
              <Mic />
            </span>
            <span className={styles.strong}>
              « Décale M. Petit à jeudi. »
            </span>
            <span className={styles.muted}>
              Jeudi 14 h est pris : 14 h 30 ?
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
