export type PaperKind =
  | "facture"
  | "échéance"
  | "cotisations"
  | "publicité";

/** What is read out of a document. `null`: the document does not say. */
export type Paper = {
  emailId: string;
  kind: PaperKind;
  issuer: string;
  reference: string | null;
  /** Euro cents, tax included. */
  amount: number | null;
  /** ISO day by which the amount is paid or taken. */
  dueOn: string | null;
  payment: "à régler" | "prélèvement automatique" | null;
  /** ISO day until which the contract can be ended, when the paper says so. */
  cancelBy: string | null;
  /** Between 0 and 1. */
  confidence: number;
};

export type PlanAction =
  | { kind: "agenda"; title: string; day: string }
  | { kind: "classement"; folder: string }
  | { kind: "archive" };

/** What to do with a paper. Decided by code, from dates and amounts. */
export type Plan = {
  verdict: string;
  /** True when a human should look before anything is paid. */
  attention: boolean;
  /** What the rules found, one sentence each. */
  checks: string[];
  actions: PlanAction[];
};
