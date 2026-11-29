export type Service = {
  title: string;
  /** A shorter name, for labels with little room. Defaults to the title. */
  short?: string;
  description: string;
  exampleSlug?: string;
  /** The animation of a service with no project to show. */
  visual?: ServiceVisualKind;
};

export type ServiceVisualKind = "extract" | "takeover" | "redesign" | "upkeep";

export const services: Service[] = [
  {
    title: "Sites web",
    description:
      "Présenter votre activité, être trouvé, inspirer confiance dès la première visite.",
    exampleSlug: "cabinet-infirmier-ozoir",
  },
  {
    title: "E-commerce",
    description:
      "Vendre en ligne, avec une boutique que vous administrez vous-même.",
    exampleSlug: "loumari-parfum",
  },
  {
    title: "Applications web",
    short: "Apps web",
    description: "Outils métier, plateformes, services sur mesure.",
    exampleSlug: "wooskill",
  },
  {
    title: "Intégration IA",
    description:
      "Un LLM branché dans vos outils : extraction, assistants, automatisation.",
    visual: "extract",
  },
  {
    title: "Reprise d’app faite avec l’IA",
    short: "Reprise d’app IA",
    description:
      "Votre app faite avec l’IA, auditée et rendue fiable en production.",
    visual: "takeover",
  },
  {
    title: "Applications mobiles",
    short: "Apps mobiles",
    description:
      "iOS et Android, avec les notifications, sur une seule base de code.",
    exampleSlug: "janaza-jamaa",
  },
  {
    title: "Refonte",
    description:
      "Moderniser un site existant : son image, sa vitesse, son expérience.",
    visual: "redesign",
  },
  {
    title: "Maintenance",
    description:
      "Mises à jour, correctifs et évolutions une fois le site en ligne.",
    visual: "upkeep",
  },
];

export const technologies: { name: string; note: string }[] = [
  { name: "Next.js", note: "Sites et applications web performants" },
  { name: "React", note: "Interfaces modernes" },
  { name: "TypeScript", note: "Un code plus sûr, plus facile à maintenir" },
  { name: "React Native", note: "Applications iOS et Android" },
  { name: "Node.js", note: "Serveurs et API" },
  { name: "IA", note: "Fonctions d’IA intégrées à vos produits" },
  {
    name: "WordPress & WooCommerce",
    note: "Sites et boutiques que vous gérez seul",
  },
];
