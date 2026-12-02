import { COMPANY } from "@/demo/lib/company";
import { EMAILS } from "@/demo/lib/emails";
import { SHOP } from "@/demo/lib/support/company";
import { SUPPORT_EMAILS } from "@/demo/lib/support/emails";
import type { Email } from "@/demo/lib/types";

export type AgentId = "devis" | "support";

export type StepId =
  | "read"
  | "extract"
  | "quote"
  | "classify"
  | "lookup"
  | "reply"
  | "await";

/** One step of an agent: what it is called, and what it does in a sentence. */
export type Step = { id: StepId; label: string; explain: string };

export type Agent = {
  id: AgentId;
  /** The name on its tab. */
  name: string;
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
    name: "Devis → facture",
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
    name: "Support client",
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
};

export const AGENT_LIST: Agent[] = [AGENTS.devis, AGENTS.support];

export function agentOf(emailId: string): Agent {
  return (
    AGENT_LIST.find((agent) =>
      agent.emails.some((email) => email.id === emailId),
    ) ?? AGENTS.devis
  );
}
