import { formatDay } from "@/demo/lib/dates";
import { formatEuro } from "@/demo/lib/money";
import { PRODUCT } from "@/demo/lib/shop/catalogue";
import { POLICY, SHOP } from "@/demo/lib/support/company";
import { findOrder } from "@/demo/lib/support/orders";
import { decideSupport } from "@/demo/lib/support/rules";
import type { SupportCategory } from "@/demo/lib/support/types";

export type Intent = "suivi" | "retour" | "litige" | "produit";

export const INTENT_LABELS: Record<Intent, string> = {
  suivi: "Suivi de commande",
  retour: "Demande de retour",
  litige: "Produit endommagé",
  produit: "Question sur un produit",
};

/** What is understood from one sentence typed in the widget. */
export type Understanding = {
  intent: Intent;
  orderNumber: string | null;
  /** What is asked about, for a product question. */
  topic: string | null;
  /** Between 0 and 1. */
  confidence: number;
};

/** A question a visitor can ask in the demo, with what the AI makes of it. */
export type Question = {
  id: string;
  /** Who is asking: the demo plays a different customer each time. */
  who: string;
  text: string;
  understanding: Understanding;
};

/**
 * The questions of the demo. Their `understanding` is written by hand: it
 * stands for what a model would return, no model produced it.
 */
export const QUESTIONS: Question[] = [
  {
    id: "suivi",
    who: "Thomas",
    text: "Où en est ma commande LUM-10418 ? Elle devait arriver le 6 janvier.",
    understanding: {
      intent: "suivi",
      orderNumber: "LUM-10418",
      topic: null,
      confidence: 0.96,
    },
  },
  {
    id: "retour",
    who: "Inès",
    text: "Je voudrais retourner la suspension de ma commande LUM-10436, elle est trop sombre.",
    understanding: {
      intent: "retour",
      orderNumber: "LUM-10436",
      topic: null,
      confidence: 0.94,
    },
  },
  {
    id: "casse",
    who: "Bruno",
    text: "Mon lampadaire est arrivé cassé, je veux être remboursé. Commande LUM-10440.",
    understanding: {
      intent: "litige",
      orderNumber: "LUM-10440",
      topic: null,
      confidence: 0.92,
    },
  },
  {
    id: "produit",
    who: "Un visiteur",
    text: "La suspension Orbe existe-t-elle en verre clair ?",
    understanding: {
      intent: "produit",
      orderNumber: null,
      topic: "Suspension Orbe, verre clair",
      confidence: 0.9,
    },
  },
];

/** A page of the shop the assistant can send the visitor to. */
export type ShopPage =
  | { kind: "produit"; variant: string }
  | { kind: "suivi"; order: string }
  | { kind: "retour"; order: string }
  | { kind: "demande"; order: string };

export function pagePath(page: ShopPage): string {
  switch (page.kind) {
    case "produit":
      return "/luminaires/suspension-orbe";
    case "suivi":
      return `/compte/commandes/${page.order}`;
    case "retour":
      return `/compte/retours/${page.order}`;
    case "demande":
      return `/compte/demandes/${page.order}`;
  }
}

export const HOME_PAGE: ShopPage = { kind: "produit", variant: PRODUCT.variants[0] };

/** What the assistant answers, and what it may do next. */
export type Answer = {
  /** What the code found in the shop's data, in one sentence. */
  found: string;
  /** The rule that applies, in one sentence. */
  rule: string;
  text: string;
  /** A page to open for the visitor. */
  link?: { label: string; page: ShopPage };
  /** Something that changes the order: never done without a click. */
  confirm?: { label: string; done: string; link: { label: string; page: ShopPage } };
  escalated: boolean;
};

const CATEGORY: Record<Exclude<Intent, "produit">, SupportCategory> = {
  suivi: "livraison",
  retour: "retour",
  litige: "litige",
};

/**
 * From what was understood to the answer. Everything here is code reading
 * the shop's data and applying its rules: the model has only said what the
 * visitor wants.
 */
export function answer(understanding: Understanding, today: string): Answer {
  if (understanding.intent === "produit") {
    const variants = PRODUCT.variants.map((v) => v.toLowerCase());
    return {
      found: `Fiche produit « ${PRODUCT.name} » : ${PRODUCT.variants.length} finitions au catalogue, ${variants.join(" et ")}.`,
      rule: "L’assistant ne répond qu’avec ce qui figure au catalogue : il n’invente pas une finition.",
      text: `La suspension Orbe existe en ${variants.join(" et en ")}. Elle n’est pas proposée en verre clair. La version ambrée est la plus lumineuse des deux.`,
      link: {
        label: "Voir la version verre ambré",
        page: { kind: "produit", variant: PRODUCT.variants[1] },
      },
      escalated: false,
    };
  }

  const order = findOrder(understanding.orderNumber);
  const decision = decideSupport(
    {
      emailId: "",
      client: { name: order?.customer ?? "", email: "" },
      orderNumber: understanding.orderNumber,
      category: CATEGORY[understanding.intent],
      summary: "",
      tone: "calme",
      missing: [],
      confidence: understanding.confidence,
    },
    order,
    today,
  );

  if (!order) {
    return {
      found: "Aucune commande à ce numéro dans la base.",
      rule: decision.rule,
      text: "Je ne retrouve pas cette commande. Je transmets votre message à l’équipe, qui vous répondra par mail.",
      escalated: true,
    };
  }

  const found = `Commande ${order.number} : ${order.items[0]!.label}, ${formatEuro(order.total)}, ${
    order.deliveredOn
      ? `livrée le ${formatDay(order.deliveredOn)}`
      : `expédiée le ${formatDay(order.shippedOn)}, en cours d’acheminement`
  }.`;

  if (decision.escalated) {
    return {
      found,
      rule: decision.rule,
      text: `Toutes nos excuses pour ce qui vous arrive. Sur une commande de ${formatEuro(order.total)}, le remboursement est décidé par une personne de l’équipe : j’ai transmis votre demande à ${SHOP.signature}, avec votre commande. Elle vous répond sous ${POLICY.humanAnswerHours} heures ouvrées.`,
      link: {
        label: "Voir ma demande",
        page: { kind: "demande", order: order.number },
      },
      escalated: true,
    };
  }

  if (decision.action === "retour") {
    return {
      found,
      rule: decision.rule,
      text: `Votre commande a été livrée le ${formatDay(order.deliveredOn!)} : vous êtes dans le délai de retour de ${POLICY.returnDays} jours. Je peux créer votre étiquette de retour prépayée ; le remboursement part dès réception du colis.`,
      confirm: {
        label: "Créer mon étiquette de retour",
        done: "C’est fait : votre étiquette de retour est prête (simulé). Elle vous attend sur la page de votre retour.",
        link: {
          label: "Voir mon retour",
          page: { kind: "retour", order: order.number },
        },
      },
      escalated: false,
    };
  }

  return {
    found,
    rule: decision.rule,
    text:
      decision.label === "Retard confirmé"
        ? `Votre commande a été expédiée le ${formatDay(order.shippedOn)} par ${order.carrier}. Elle aurait dû arriver au plus tard le ${formatDay(order.promisedOn)} : toutes nos excuses pour ce retard. Si elle n’est pas livrée sous ${POLICY.lateGraceDays} jours ouvrés, nous vous la renvoyons ou nous vous remboursons, à votre choix.`
        : `Votre commande a été expédiée le ${formatDay(order.shippedOn)} par ${order.carrier}. Elle est attendue au plus tard le ${formatDay(order.promisedOn)}.`,
    link: {
      label: "Suivre mon colis",
      page: { kind: "suivi", order: order.number },
    },
    escalated: false,
  };
}
