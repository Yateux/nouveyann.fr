import styles from "./theme.module.css";

/** Who does what, in order, and what is simulated on this page. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        Comment ça marche
      </h2>
      <p className={styles.text}>
        Mail, site ou voix, le principe est le même : une IA comprend la
        demande, le code calcule, un humain valide.
      </p>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            1
          </span>
          <span className={styles.stepWho}>L’IA lit</span>
          <span className={styles.stepWhat}>
            Elle transforme une phrase écrite ou dite librement en fiche : qui,
            quoi, ce qui manque. C’est son seul rôle.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            2
          </span>
          <span className={styles.stepWho}>Le code décide</span>
          <span className={styles.stepWhat}>
            Prix, délais de retour, créneaux libres : ce qui doit être exact
            vient de vos données et de vos règles, jamais du modèle.
          </span>
        </li>
        <li className={styles.step}>
          <span className={styles.stepRank} aria-hidden="true">
            3
          </span>
          <span className={styles.stepWho}>Vous validez</span>
          <span className={styles.stepWhat}>
            Rien n’est envoyé, créé ou annulé sans un accord. Et quand un cas
            sort du cadre, l’agent passe la main.
          </span>
        </li>
      </ol>
      <p className={styles.simulated}>
        Ici, la part de l’IA est simulée avec des données fictives : aucun
        modèle n’est appelé, aucun mail n’est envoyé, le micro n’écoute pas.
      </p>
    </section>
  );
}
