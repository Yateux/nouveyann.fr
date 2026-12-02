import type { QuoteLine, RequestType } from "@/demo/lib/types";

/**
 * The price grid. Made-up prices, before tax, in euro cents. In production
 * this is the one place the quote takes its amounts from: the AI reads the
 * request, it never sets a price.
 */
export const PRICE_GRID = {
  deplacement: { label: "Déplacement", unitPrice: 6_000 },
  "recherche-fuite": { label: "Recherche de fuite", unitPrice: 12_000 },
  "chauffe-eau-200-fourniture": {
    label: "Chauffe-eau électrique 200 L, fourniture",
    unitPrice: 69_000,
  },
  "chauffe-eau-200-pose": {
    label: "Chauffe-eau électrique 200 L, pose et raccordement",
    unitPrice: 32_000,
  },
  "wc-suspendu-fourniture": {
    label: "WC suspendu avec bâti-support, fourniture",
    unitPrice: 38_000,
  },
  "wc-suspendu-pose": { label: "WC suspendu, pose", unitPrice: 29_000 },
  debouchage: { label: "Débouchage de canalisation", unitPrice: 15_000 },
} as const;

export type PriceItemId = keyof typeof PRICE_GRID;

export const REQUEST_LABELS: Record<RequestType, string> = {
  fuite: "Fuite",
  "chauffe-eau": "Remplacement de chauffe-eau",
  "wc-suspendu": "Pose de WC suspendu",
  debouchage: "Canalisation bouchée",
  "renovation-sdb": "Rénovation de salle de bain",
};

type Rule =
  | { kind: "items"; items: PriceItemId[]; note?: string }
  | { kind: "visit"; reason: string };

/** What each type of request is made of. */
export const PRICING_RULES: Record<RequestType, Rule> = {
  fuite: {
    kind: "items",
    items: ["deplacement", "recherche-fuite"],
    note: "La réparation est chiffrée sur place, une fois la fuite localisée.",
  },
  "chauffe-eau": {
    kind: "items",
    items: [
      "deplacement",
      "chauffe-eau-200-fourniture",
      "chauffe-eau-200-pose",
    ],
  },
  "wc-suspendu": {
    kind: "items",
    items: ["deplacement", "wc-suspendu-fourniture", "wc-suspendu-pose"],
  },
  debouchage: { kind: "items", items: ["deplacement", "debouchage"] },
  "renovation-sdb": {
    kind: "visit",
    reason:
      "Une rénovation de salle de bain se chiffre sur visite : les surfaces, l’état des réseaux et le choix des matériaux font le prix.",
  },
};

export type Pricing =
  | { kind: "lines"; lines: QuoteLine[]; note?: string }
  | { kind: "visit"; reason: string };

/** The lines of a quote for one type of request, or a visit when no price holds. */
export function priceRequest(type: RequestType): Pricing {
  const rule = PRICING_RULES[type];
  if (rule.kind === "visit") return rule;

  return {
    kind: "lines",
    note: rule.note,
    lines: rule.items.map((id) => {
      const item = PRICE_GRID[id];
      return {
        id,
        label: item.label,
        quantity: 1,
        unitPrice: item.unitPrice,
        total: item.unitPrice,
      };
    }),
  };
}
