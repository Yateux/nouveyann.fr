import { ADMIN_EMAILS } from "@/demo/lib/admin/emails";
import { OWNER } from "@/demo/lib/admin/owner";
import { COMPANY } from "@/demo/lib/company";
import { EMAILS } from "@/demo/lib/emails";
import { SHOP } from "@/demo/lib/support/company";
import { SUPPORT_EMAILS } from "@/demo/lib/support/emails";
import type { Email } from "@/demo/lib/types";

export type AgentId = "devis" | "support" | "papiers";

export type StepId =
  | "read"
  | "extract"
  | "quote"
  | "classify"
  | "lookup"
  | "parse"
  | "check"
  | "plan"
  | "reply"
  | "await";

/** One step of an agent: what it is called, and what it does in a sentence. */
export type Step = { id: StepId; label: string; explain: string };

export type Agent = {
  id: AgentId;
  /** Its address under /demo. */
  slug: string;
  /** The name on its tab. */
  name: string;
  /** Who it works for, in a few words. */
  audience: string;
  /** The title and the introduction of its page. */
  page: { title: string; lede: string; metaTitle: string; metaDescription: string };
  /** What it does for the company, in one sentence. */
  role: string;
  company: { name: string; fictional: string; activity: string; email: string };
  emails: Email[];
  steps: Step[];
};

const READ: Step = {
  id: "read",
  label: "Lecture du mail",
  explain: "L’agent lit le message tel qu’il est arrivé, sans rien modifier.",
};

const AWAIT: Step = {
  id: "await",
  label: "En attente de validation",
  explain:
    "L’agent s’arrête ici. Rien ne part tant que vous n’avez pas relu et validé.",
};

export const AGENTS: Record<AgentId, Agent> = {
  devis: {
    id: "devis",
    slug: "devis-facture",
    name: "Devis → facture",
    audience: "Artisans, prestataires, tout métier qui chiffre à la demande",
    page: {
      title: "Du mail au devis, sans ressaisie.",
      lede: "Un client écrit pour demander un prix. L’agent lit sa demande, calcule le devis avec votre grille tarifaire et prépare la réponse. Vous relisez, vous validez.",
      metaTitle: "Démo : agent IA devis → facture pour artisan",
      metaDescription:
        "Démo simulée d’un agent IA qui transforme une demande reçue par mail en devis chiffré, puis en facture, avec validation humaine. Entreprise et données fictives.",
    },
    role: "Il transforme une demande reçue par mail en devis chiffré, prépare la réponse, puis suit le dossier jusqu’à la facture payée.",
    company: {
      name: COMPANY.name,
      fictional: COMPANY.fictional,
      activity: "Artisan plombier",
      email: COMPANY.email,
    },
    emails: EMAILS,
    steps: [
      READ,
      {
        id: "extract",
        label: "Extraction de la demande",
        explain:
          "Il en tire une fiche : qui écrit, ce qu’il veut, ce qui manque. C’est le seul travail confié à l’IA.",
      },
      {
        id: "quote",
        label: "Calcul du devis",
        explain:
          "Les prix viennent de votre grille tarifaire, appliquée par du code. L’IA ne fixe aucun montant.",
      },
      {
        id: "reply",
        label: "Brouillon de réponse",
        explain:
          "La réponse est préparée à partir de la fiche et du devis, et demande ce qui manque.",
      },
      AWAIT,
    ],
  },
  support: {
    id: "support",
    slug: "support-client",
    name: "Support client",
    audience: "Boutiques en ligne, services après-vente",
    page: {
      title: "Le support client, trié et préparé.",
      lede: "Colis en retard, retour, facture, produit cassé : l’agent classe chaque message, retrouve la commande et applique vos règles. Quand un cas sort du cadre, il vous le passe.",
      metaTitle: "Démo : agent IA de support client pour boutique en ligne",
      metaDescription:
        "Démo simulée d’un agent IA de support client : classement des demandes, recherche de la commande, règles de la boutique et passage à un humain. Données fictives.",
    },
    role: "Il classe chaque demande, retrouve la commande, applique les règles de la boutique et prépare la réponse. Hors cadre, il passe la main à un humain.",
    company: {
      name: SHOP.name,
      fictional: SHOP.fictional,
      activity: SHOP.activity,
      email: SHOP.email,
    },
    emails: SUPPORT_EMAILS,
    steps: [
      READ,
      {
        id: "classify",
        label: "Classement de la demande",
        explain:
          "Il identifie le sujet, la commande citée et le ton du message. C’est le seul travail confié à l’IA.",
      },
      {
        id: "lookup",
        label: "Commande et règles",
        explain:
          "Le code retrouve la commande et applique les règles de la boutique : délais, retours, seuil de remboursement.",
      },
      {
        id: "reply",
        label: "Brouillon de réponse",
        explain:
          "La réponse est préparée à partir de la commande et de la règle appliquée.",
      },
      AWAIT,
    ],
  },
  papiers: {
    id: "papiers",
    slug: "papiers-echeances",
    name: "Papiers et échéances",
    audience: "Indépendants, particuliers, petites structures sans secrétariat",
    role: "Il lit chaque papier reçu, note le montant et l’échéance, vérifie qu’ils sont cohérents, puis propose les rappels et le classement. Rien n’est payé à votre place.",
    page: {
      title: "Vos papiers, lus, classés, rappelés.",
      lede: "Factures, avis d’échéance, appels de cotisations : l’agent lit chaque papier, repère ce qui est à payer et pour quand, signale un montant inhabituel et prépare les rappels. Vous validez.",
      metaTitle: "Démo : agent IA pour les papiers et les échéances",
      metaDescription:
        "Démo simulée d’un agent IA qui lit factures et avis d’échéance, vérifie les montants, propose rappels et classement, avec validation humaine. Données fictives.",
    },
    company: {
      name: OWNER.name,
      fictional: OWNER.fictional,
      activity: OWNER.activity,
      email: OWNER.email,
    },
    emails: ADMIN_EMAILS,
    steps: [
      READ,
      {
        id: "parse",
        label: "Lecture du papier",
        explain:
          "Il relève ce que c’est, qui l’envoie, le montant et l’échéance. C’est le seul travail confié à l’IA.",
      },
      {
        id: "check",
        label: "Vérifications",
        explain:
          "Le code compare le montant au précédent et calcule les dates : rien n’est estimé par le modèle.",
      },
      {
        id: "plan",
        label: "Actions proposées",
        explain:
          "Rappels dans l’agenda et classement, selon vos règles. L’agent ne paie rien et ne résilie rien.",
      },
      AWAIT,
    ],
  },
};

export const AGENT_LIST: Agent[] = [
  AGENTS.devis,
  AGENTS.support,
  AGENTS.papiers,
];

export function agentBySlug(slug: string): Agent | undefined {
  return AGENT_LIST.find((agent) => agent.slug === slug);
}

export function agentOf(emailId: string): Agent {
  return (
    AGENT_LIST.find((agent) =>
      agent.emails.some((email) => email.id === emailId),
    ) ?? AGENTS.devis
  );
}
