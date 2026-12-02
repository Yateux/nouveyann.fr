import styles from "./DemoBadge.module.css";

/** Always on screen: nobody should take the demo for a real company. */
export function DemoBadge() {
  return (
    <p className={styles.bar}>
      <span className={styles.dot} aria-hidden="true" />
      Démo simulée · entreprise et données fictives
    </p>
  );
}
