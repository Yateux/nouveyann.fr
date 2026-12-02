import { PRACTICE } from "@/demo/lib/agenda/data";
import { COMPANY } from "@/demo/lib/company";
import { SHOP } from "@/demo/lib/support/company";

export type AgentId = "devis" | "boutique" | "agenda";

/** Where an agent lives: each demo shows a different one. */
export type Surface = "mail" | "site" | "voix";

export const SURFACE_LABELS: Record<Surface, string> = {
  mail: "Par mail",
  site: "Sur votre site",
  voix: "À la voix",
};

export type Agent = {
  id: AgentId;
  /** Its address under /demo. */
  slug: string;
  surface: Surface;
  /** The name on its tab. */
  name: string;
  /** Who it is for, in a few words. */
  audience: string;
  /** What it does, in one sentence. */
  role: string;
  /** The same, shorter, for the list of agents. */
  pitch: string;
  company: { name: string; fictional: string; activity: string };
  /** What it would be plugged into at a customer's, in place of the demo data. */
  plugs: string[];
  /** The title and the introduction of its page. */
  page: {
    title: string;
    lede: string;
    metaTitle: string;
    metaDescription: string;
  };
};

export const AGENTS: Record<AgentId, Agent> = {
  devis: {
    id: "devis",
    slug: "devis-facture",
    surface: "mail",
    name: "Devis → facture",
    audience: "Artisans, prestataires, tout métier qui chiffre à la demande",
    pitch: "Une demande arrive par mail : il calcule le devis avec votre grille et prépare la réponse.",
    role: "Il transforme une demande reçue par mail en devis chiffré, prépare la réponse, puis suit le dossier jusqu’à la facture payée.",
    company: {
      name: COMPANY.name,
      fictional: COMPANY.fictional,
      activity: "Artisan plombier",
    },
    plugs: [
      "Votre grille tarifaire et vos conditions, écrites dans le code",
      "Votre messagerie : le brouillon arrive là où vous répondez déjà",
      "Votre outil de devis et de facturation, pour ne rien ressaisir",
    ],
    page: {
      title: "Du mail au devis, sans ressaisie.",
      lede: "Un client écrit pour demander un prix. L’agent lit sa demande, calcule le devis avec votre grille tarifaire et prépare la réponse. Vous relisez, vous validez.",
      metaTitle: "Démo : agent IA devis → facture pour artisan",
      metaDescription:
        "Démo simulée d’un agent IA qui transforme une demande reçue par mail en devis chiffré, puis en facture, avec validation humaine. Entreprise et données fictives.",
    },
  },
  boutique: {
    id: "boutique",
    slug: "assistant-boutique",
    surface: "site",
    name: "Assistant de boutique",
    audience: "Boutiques en ligne, sites avec un espace client",
    pitch: "Il répond aux visiteurs de votre boutique : commande, retour, recherche de produit.",
    role: "Il répond aux visiteurs sur le site : il retrouve la commande dans votre base, applique vos règles et ouvre la bonne page. Il demande avant d’agir, et passe la main quand il le faut.",
    company: {
      name: SHOP.name,
      fictional: SHOP.fictional,
      activity: SHOP.activity,
    },
    plugs: [
      "Votre base de commandes et votre catalogue, en lecture",
      "Vos règles : délais de retour, seuils, cas à transmettre à l’équipe",
      "Votre boutique : Shopify, PrestaShop, WooCommerce ou site sur mesure",
    ],
    page: {
      title: "Sur votre site, il répond et il guide.",
      lede: "« Où est ma commande ? », « Je cherche une lampe en laiton à moins de 100 € » : l’assistant cherche dans votre boutique, répond avec vos règles et amène le client sur la bonne page.",
      metaTitle: "Démo : assistant IA sur un site e-commerce",
      metaDescription:
        "Démo simulée d’un assistant IA intégré à une boutique en ligne (Shopify, PrestaShop, WooCommerce) : suivi de commande, retour, recherche de produit. Données fictives.",
    },
  },
  agenda: {
    id: "agenda",
    slug: "agenda-vocal",
    surface: "voix",
    name: "Agenda à la voix",
    audience: "Cabinets, salons, artisans : tous ceux qui ont les mains prises",
    pitch: "Vous parlez, il cherche dans votre agenda et propose. Il n’écrit qu’après votre accord.",
    role: "Vous parlez, il cherche dans votre agenda : trouver un créneau, déplacer un rendez-vous, lire la journée. Il n’écrit rien sans votre accord.",
    company: {
      name: PRACTICE.name,
      fictional: PRACTICE.fictional,
      activity: PRACTICE.activity,
    },
    plugs: [
      "Votre agenda existant : Google Agenda, Outlook ou logiciel métier",
      "Vos horaires, vos durées de séance, vos règles de réservation",
      "Un écran de confirmation : rien n’est écrit sans votre accord",
    ],
    page: {
      title: "Votre agenda, à la voix.",
      lede: "Vous dites ce que vous voulez, l’agent le comprend, cherche dans l’agenda et propose. Vous confirmez d’un geste : c’est seulement là qu’il écrit.",
      metaTitle: "Démo : agent IA vocal pour la prise de rendez-vous",
      metaDescription:
        "Démo simulée d’un agent IA vocal branché sur un agenda : trouver un créneau, déplacer ou annuler un rendez-vous, avec confirmation. Données fictives.",
    },
  },
};

export const AGENT_LIST: Agent[] = [
  AGENTS.devis,
  AGENTS.boutique,
  AGENTS.agenda,
];

export function agentBySlug(slug: string): Agent | undefined {
  return AGENT_LIST.find((agent) => agent.slug === slug);
}

/* ---------- The steps of the quote agent ---------- */

export type StepId = "read" | "extract" | "quote" | "reply" | "await";

/** One step: what it is called, and what it does in a sentence. */
export type Step = { id: StepId; label: string; explain: string };

export const QUOTE_STEPS: Step[] = [
  {
    id: "read",
    label: "Lecture du mail",
    explain: "L’agent lit le message tel qu’il est arrivé, sans rien modifier.",
  },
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
  {
    id: "await",
    label: "En attente de validation",
    explain:
      "L’agent s’arrête ici. Rien ne part tant que vous n’avez pas relu et validé.",
  },
];
