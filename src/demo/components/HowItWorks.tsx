import { Code2, Info, Sparkles, UserCheck } from "lucide-react";
import styles from "./HowItWorks.module.css";

const NODES = [
  {
    who: "ia",
    Icon: Sparkles,
    name: "L’IA comprend",
    text: "Elle transforme une phrase écrite ou dite librement en fiche : qui, quoi, ce qui manque. C’est son seul rôle.",
  },
  {
    who: "code",
    Icon: Code2,
    name: "Le code décide",
    text: "Prix, délais, créneaux libres : ce qui doit être exact vient de vos données et de vos règles, jamais du modèle.",
  },
  {
    who: "vous",
    Icon: UserCheck,
    name: "Vous validez",
    text: "Rien n’est envoyé, créé ou annulé sans un accord. Ce qui sort du cadre revient à un humain.",
  },
] as const;

/** Who does what, in order, and what is simulated on this page. */
export function HowItWorks() {
  return (
    <section className={styles.how} aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        Comment ça marche
      </h2>
      <p className={styles.lead}>
        Mail, site ou voix, le principe est le même. Chacun fait ce qu’il fait
        bien, et rien d’autre.
      </p>

      <ol className={styles.flow}>
        {NODES.map(({ who, Icon, name, text }) => (
          <li key={who} className={styles.node} data-who={who}>
            <span className={styles.point} aria-hidden="true">
              <Icon />
            </span>
            <div>
              <h3 className={styles.name}>{name}</h3>
              <p className={styles.text}>{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className={styles.note}>
        <Info aria-hidden="true" />
        Sur cette page, la part de l’IA est simulée avec des données fictives :
        aucun modèle n’est appelé, aucun mail n’est envoyé, le micro n’écoute
        pas.
      </p>
    </section>
  );
}
