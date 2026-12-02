import type { Paper } from "@/demo/lib/admin/types";

/**
 * What the reading returns for each paper of the demo, written by hand.
 * No model produced these: they stand for what one would return.
 */
export const PAPERS: Record<string, Paper> = {
  "facture-energie": {
    emailId: "facture-energie",
    kind: "facture",
    issuer: "Volta Énergie",
    reference: "VE-2027-004512",
    amount: 18_420,
    dueOn: "2027-01-25",
    payment: "à régler",
    cancelBy: null,
    confidence: 0.97,
  },
  "echeance-assurance": {
    emailId: "echeance-assurance",
    kind: "échéance",
    issuer: "Assurances Mérieux",
    reference: "RC-448 201",
    amount: 41_200,
    dueOn: "2027-02-01",
    payment: "prélèvement automatique",
    cancelBy: "2027-01-20",
    confidence: 0.94,
  },
  "appel-cotisations": {
    emailId: "appel-cotisations",
    kind: "cotisations",
    issuer: "Caisse des indépendants",
    reference: "CI-2027-T1-88213",
    amount: 124_800,
    dueOn: "2027-02-05",
    payment: "à régler",
    cancelBy: null,
    confidence: 0.96,
  },
  "publicite-imprimante": {
    emailId: "publicite-imprimante",
    kind: "publicité",
    issuer: "Bureau Express",
    reference: null,
    amount: null,
    dueOn: null,
    payment: null,
    cancelBy: null,
    confidence: 0.99,
  },
};
