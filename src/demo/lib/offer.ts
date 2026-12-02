/** Tasks an agent can take on, beyond the three shown. Examples, not a catalogue. */
export const OTHER_TASKS = [
  {
    name: "Relancer les factures impayées",
    text: "Il repère les retards, adapte le ton à leur ancienneté et prépare chaque relance.",
  },
  {
    name: "Trier les demandes entrantes",
    text: "Il lit chaque demande, la qualifie et l’oriente vers la bonne personne, avec un résumé.",
  },
  {
    name: "Saisir les factures fournisseurs",
    text: "Il lit la facture, la rapproche du bon de commande et signale les écarts.",
  },
  {
    name: "Chercher dans vos documents",
    text: "Il répond aux questions de l’équipe à partir de vos procédures et de vos contrats, en citant la source.",
  },
  {
    name: "Rédiger les comptes rendus",
    text: "Il transforme une réunion en décisions, en tâches et en relances datées.",
  },
  {
    name: "Suivre les papiers et les échéances",
    text: "Il lit factures et avis d’échéance, note quoi payer et pour quand, et pose les rappels.",
  },
];

/** The questions a visitor asks about agents, answered in a few lines. */
export const AGENT_FAQ = [
  {
    question: "Qu’est-ce qu’un agent IA ?",
    answer:
      "Un programme qui prend en charge une tâche répétitive dans vos outils : il lit une demande, cherche dans vos données, prépare la réponse ou l’action, puis s’arrête pour que vous validiez.",
  },
  {
    question: "L’IA décide-t-elle des prix ou des remboursements ?",
    answer:
      "Non. L’IA comprend la demande ; c’est du code qui applique votre grille tarifaire et vos règles. Ce qu’elle a compris est affiché, et rien n’est envoyé, créé ou annulé sans un accord.",
  },
  {
    question: "Sur quels outils un agent peut-il se brancher ?",
    answer:
      "Une messagerie, un site ou une boutique en ligne (Shopify, PrestaShop, WooCommerce, site sur mesure), un agenda, une base de données ou un outil métier qui donne accès à ses données.",
  },
  {
    question: "Par où commencer ?",
    answer:
      "Par une seule tâche, répétitive, dont on connaît les règles. Un appel de trente minutes suffit pour savoir si un agent peut la prendre en charge.",
  },
];
