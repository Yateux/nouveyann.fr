import type { Triage } from "@/demo/lib/support/types";

/**
 * What the triage returns for each message of the demo, written by hand.
 * No model produced these: they stand for what one would return.
 */
export const TRIAGES: Record<string, Triage> = {
  "colis-en-retard": {
    emailId: "colis-en-retard",
    client: { name: "Thomas Girard", email: "thomas.girard@courriel.example" },
    orderNumber: "LUM-10418",
    category: "livraison",
    summary:
      "Commande du 28 décembre non reçue, alors que la livraison était annoncée avant le 6 janvier. C’était un cadeau.",
    tone: "inquiet",
    missing: [],
    confidence: 0.95,
  },
  "retour-suspension": {
    emailId: "retour-suspension",
    client: { name: "Inès Morel", email: "ines.morel@courriel.example" },
    orderNumber: "LUM-10436",
    category: "retour",
    summary:
      "Souhaite renvoyer la suspension Orbe : le verre fumé est plus sombre qu’attendu. Produit non installé, emballage conservé.",
    tone: "calme",
    missing: [],
    confidence: 0.94,
  },
  "facture-cabinet": {
    emailId: "facture-cabinet",
    client: { name: "Julie Perrin", email: "j.perrin@cabinet-perrin.example" },
    orderNumber: "LUM-10391",
    category: "facturation",
    summary:
      "Demande le renvoi de la facture d’une commande de six appliques, pour la comptabilité du cabinet.",
    tone: "calme",
    missing: [],
    confidence: 0.97,
  },
  "lampadaire-casse": {
    emailId: "lampadaire-casse",
    client: { name: "Bruno Castel", email: "bruno.castel@courriel.example" },
    orderNumber: "LUM-10440",
    category: "litige",
    summary:
      "Lampadaire Arche reçu avec le socle en marbre fendu. Exige un remboursement immédiat, menace de contester le paiement et de laisser un avis.",
    tone: "mécontent",
    missing: ["Photos du socle et de l’emballage"],
    confidence: 0.9,
  },
};
