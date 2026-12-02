import type { ReactNode } from "react";
import styles from "./FactSheet.module.css";
import ui from "./ui.module.css";

export type FactGroup = {
  title: string;
  fields: { term: string; value: ReactNode | null }[];
};

/**
 * A record of what was read or found: groups of fields, what is missing, and
 * how sure the reading is. A field the source does not give says so.
 */
export function FactSheet({
  title,
  source,
  groups,
  missing,
  confidence,
  children,
}: {
  title: string;
  source?: string;
  groups: FactGroup[];
  missing?: string[];
  confidence?: number;
  children?: ReactNode;
}) {
  const percent =
    confidence === undefined ? null : Math.round(confidence * 100);

  return (
    <div className={`${ui.sheet} ${ui.reveal}`}>
      <div className={ui.cardHead}>
        <h4 className={ui.cardTitle}>{title}</h4>
        {source ? <p className={ui.hint}>{source}</p> : null}
      </div>

      <div className={styles.frame}>
      <div className={styles.grid}>
        {groups.map((group) => (
          <div key={group.title}>
            <h5 className={styles.groupTitle}>{group.title}</h5>
            <dl className={styles.fields}>
              {group.fields.map((field) => (
                <div key={field.term} className={styles.field}>
                  <dt>{field.term}</dt>
                  <dd>
                    {field.value ?? (
                      <span className={styles.absent}>
                        Non précisé dans le mail
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}

        {missing ? (
          <div className={styles.wide}>
            <h5 className={styles.groupTitle}>Informations manquantes</h5>
            {missing.length > 0 ? (
              <ul className={styles.missing}>
                {missing.map((item) => (
                  <li key={item}>
                    <span aria-hidden="true">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={ui.hint}>Aucune : le message dit tout.</p>
            )}
          </div>
        ) : null}

        {percent !== null ? (
          <div className={styles.wide}>
            <h5 className={styles.groupTitle}>Niveau de confiance</h5>
            <p className={styles.confidence}>
              <span className={styles.track} aria-hidden="true">
                <span className={styles.fill} style={{ width: `${percent}%` }} />
              </span>
              <span className={styles.value}>{percent} %</span>
            </p>
          </div>
        ) : null}

        {children ? <div className={styles.wide}>{children}</div> : null}
      </div>
      </div>
    </div>
  );
}
