export type SupportCategory = "livraison" | "retour" | "facturation" | "litige";

export type Tone = "calme" | "inquiet" | "mécontent";

/** What is read out of a customer message. `null`: the message does not say. */
export type Triage = {
  emailId: string;
  client: { name: string; email: string };
  orderNumber: string | null;
  category: SupportCategory;
  summary: string;
  tone: Tone;
  missing: string[];
  /** Between 0 and 1. */
  confidence: number;
};

export type OrderStatus = "en-transit" | "livrée";

/** Amounts are integers, in euro cents, tax included. */
export type Order = {
  number: string;
  customer: string;
  placedOn: string;
  shippedOn: string;
  /** Latest delivery day promised at checkout. */
  promisedOn: string;
  deliveredOn: string | null;
  status: OrderStatus;
  carrier: string;
  tracking: string;
  items: { label: string; quantity: number; unitPrice: number }[];
  total: number;
  invoiceNumber: string;
};

export type SupportAction = "suivi" | "retour" | "facture" | "escalade";

/** What the shop's rules say to do. Decided by code, never by the model. */
export type SupportDecision = {
  action: SupportAction;
  label: string;
  /** The rule applied, in one sentence, with the facts it rests on. */
  rule: string;
  /** What the answer will carry. */
  next: string;
  escalated: boolean;
};
