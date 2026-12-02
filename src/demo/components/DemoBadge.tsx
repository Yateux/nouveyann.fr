import { Info } from "lucide-react";
import styles from "./DemoBadge.module.css";

/** Said once, just above the demo: nobody should take it for a real company. */
export function DemoBadge() {
  return (
    <p className={styles.note}>
      <Info aria-hidden="true" />
      Démo simulée : entreprise et données fictives, aucune IA n’est appelée.
    </p>
  );
}
