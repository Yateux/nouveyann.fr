import { COMPANY } from "@/demo/lib/company";
import { formatEuro, formatRate } from "@/demo/lib/money";
import type { Extraction, QuoteLine, Totals } from "@/demo/lib/types";
import styles from "./DocumentSheet.module.css";
import ui from "./ui.module.css";

/** A quote or an invoice: same sheet, same lines, different notices. */
export function DocumentSheet({
  kind,
  number,
  status,
  meta,
  client,
  lines,
  totals,
  note,
  mentions = [],
}: {
  kind: "Devis" | "Facture";
  number: string;
  status?: { label: string; className: string };
  meta: { term: string; value: string }[];
  client: Extraction["client"];
  lines: QuoteLine[];
  totals: Totals;
  note?: string;
  mentions?: string[];
}) {
  return (
    <div className={`${styles.sheet} ${ui.reveal}`}>
      <div className={styles.head}>
        <h3 className={styles.kind}>
          {kind}
          <span className={styles.number}>
            <span className={ui.srOnly}> numéro </span>
            {number}
          </span>
        </h3>
        {status ? <span className={status.className}>{status.label}</span> : null}
      </div>

      <div className={styles.parties}>
        <div>
          <p className={styles.partyLabel}>Émetteur</p>
          <p className={styles.party}>
            <strong>
              {COMPANY.name} ({COMPANY.fictional})
            </strong>
            {COMPANY.address}
            <br />
            SIRET {COMPANY.siret}
            <br />
            {COMPANY.email}
          </p>
        </div>
        <div>
          <p className={styles.partyLabel}>Client</p>
          <p className={styles.party}>
            <strong>{client.name}</strong>
            {client.address ?? "Adresse à confirmer"}
            <br />
            {client.email}
            {client.phone ? (
              <>
                <br />
                {client.phone}
              </>
            ) : null}
          </p>
        </div>
      </div>

      <dl className={styles.meta}>
        {meta.map((item) => (
          <div key={item.term}>
            <dt>{item.term} :</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <caption className={ui.srOnly}>
            Lignes du document {number}
          </caption>
          <thead>
            <tr>
              <th scope="col">Désignation</th>
              <th scope="col">Qté</th>
              <th scope="col">Prix unitaire HT</th>
              <th scope="col">Total HT</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                <th scope="row">{line.label}</th>
                <td>{line.quantity}</td>
                <td>{formatEuro(line.unitPrice)}</td>
                <td>{formatEuro(line.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className={styles.totals}>
        <div>
          <dt>Total HT</dt>
          <dd>{formatEuro(totals.subtotal)}</dd>
        </div>
        <div>
          <dt>TVA {formatRate(totals.vatRate)}</dt>
          <dd>{formatEuro(totals.vat)}</dd>
        </div>
        <div className={styles.grand}>
          <dt>Total TTC</dt>
          <dd>{formatEuro(totals.total)}</dd>
        </div>
      </dl>

      {note ? <p className={styles.note}>{note}</p> : null}

      {mentions.length > 0 ? (
        <ul className={styles.mentions}>
          {mentions.map((mention) => (
            <li key={mention}>{mention}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
