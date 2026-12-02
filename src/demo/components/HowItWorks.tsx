import styles from "./theme.module.css";

/** What is real and what is simulated, said once under the demo. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        Comment ça marche
      </h2>
      <p className={styles.text}>
        En production, une IA extrait la demande, le code calcule le devis, un
        humain valide. Ici, l’extraction est simulée avec des données fictives.
      </p>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <span className={styles.stepWho}>1. Une IA extrait</span>
          <span className={styles.stepWhat}>
            Le client, la demande, l’urgence et ce qui manque, dans un format
            imposé.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepWho}>2. Le code calcule</span>
          <span className={styles.stepWhat}>
            Les prix viennent d’une grille, les totaux et les numéros du code.
            L’IA ne fixe aucun montant.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepWho}>3. Un humain valide</span>
          <span className={styles.stepWhat}>
            Rien ne part chez le client sans relecture ni accord.
          </span>
        </li>
      </ol>
    </section>
  );
}
