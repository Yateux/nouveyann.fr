import styles from "./theme.module.css";

/** Who does what, in order, and what is simulated on this page. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        Comment ça marche
      </h2>
      <p className={styles.text}>
        En production, une IA extrait la demande, le code calcule, un humain
        valide. Chacun fait ce qu’il fait bien, et rien d’autre.
      </p>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            1
          </span>
          <span className={styles.stepWho}>L’IA lit</span>
          <span className={styles.stepWhat}>
            Elle transforme un message écrit librement en fiche : qui, quoi, ce
            qui manque. C’est son seul rôle.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            2
          </span>
          <span className={styles.stepWho}>Le code décide</span>
          <span className={styles.stepWhat}>
            Prix, totaux, numéros, délais de retour : ce qui doit être exact
            vient de vos règles, jamais du modèle.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            3
          </span>
          <span className={styles.stepWho}>Vous validez</span>
          <span className={styles.stepWhat}>
            Rien ne part chez un client sans votre relecture. Et quand un cas
            sort du cadre, l’agent vous le passe.
          </span>
        </li>
      </ol>
      <p className={styles.simulated}>
        Ici, l’extraction est simulée avec des données fictives : aucune IA
        n’est appelée, et aucun mail n’est envoyé.
      </p>
    </section>
  );
}
