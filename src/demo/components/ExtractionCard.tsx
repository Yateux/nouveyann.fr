import { REQUEST_LABELS } from "@/demo/lib/pricing";
import type { Extraction, Urgency } from "@/demo/lib/types";
import styles from "./ExtractionCard.module.css";
import ui from "./ui.module.css";

const URGENCY: Record<Urgency, { label: string; chip: string }> = {
  urgente: { label: "Urgente", chip: `${ui.chip} ${ui.chipWarn}` },
  "sous-48h": { label: "Sous 48 h", chip: `${ui.chip} ${ui.chipWarn}` },
  normale: { label: "Normale", chip: ui.chip },
};

function Field({ term, value }: { term: string; value: string | null }) {
  return (
    <div className={styles.field}>
      <dt>{term}</dt>
      <dd>
        {value ?? <span className={styles.absent}>Non précisé dans le mail</span>}
      </dd>
    </div>
  );
}

/** What was read out of the email, laid out as a record. */
export function ExtractionCard({
  extraction,
  source,
}: {
  extraction: Extraction;
  source: string;
}) {
  const { client, request } = extraction;
  const percent = Math.round(extraction.confidence * 100);
  const urgency = URGENCY[request.urgency];

  return (
    <section
      className={`${ui.card} ${ui.reveal}`}
      aria-labelledby="extraction-title"
    >
      <div className={ui.cardHead}>
        <h3 id="extraction-title" className={ui.cardTitle}>
          Fiche extraite du mail
        </h3>
        <p className={ui.hint}>{source}</p>
      </div>

      <div className={styles.grid}>
        <div>
          <h4 className={styles.groupTitle}>Client</h4>
          <dl className={styles.fields}>
            <Field term="Nom" value={client.name} />
            <Field term="E-mail" value={client.email} />
            <Field term="Téléphone" value={client.phone} />
            <Field term="Adresse" value={client.address} />
            <Field term="Ville" value={client.city} />
          </dl>
        </div>

        <div>
          <h4 className={styles.groupTitle}>Demande</h4>
          <dl className={styles.fields}>
            <Field term="Type" value={REQUEST_LABELS[request.type]} />
            <Field term="Description" value={request.description} />
            <div className={styles.field}>
              <dt>Urgence</dt>
              <dd>
                <span className={urgency.chip}>{urgency.label}</span>
              </dd>
            </div>
            <Field term="Disponibilités" value={request.availability} />
          </dl>
        </div>

        <div className={styles.wide}>
          <h4 className={styles.groupTitle}>Informations manquantes</h4>
          {extraction.missing.length > 0 ? (
            <ul className={styles.missing}>
              {extraction.missing.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">•</span>
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className={ui.hint}>Aucune : la demande est complète.</p>
          )}
        </div>

        <div className={styles.wide}>
          <h4 className={styles.groupTitle}>Niveau de confiance</h4>
          <p className={styles.confidence}>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.fill} style={{ width: `${percent}%` }} />
            </span>
            <span className={styles.value}>{percent} %</span>
          </p>
        </div>
      </div>
    </section>
  );
}
