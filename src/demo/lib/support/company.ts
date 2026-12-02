/** The shop of the support demo. Made up, like its orders and its customers. */
export const SHOP = {
  name: "Atelier Lumen",
  fictional: "boutique fictive",
  activity: "Luminaires en ligne",
  email: "sav@atelier-lumen.example",
  signature: "Camille",
  team: "Service client",
  manager: "la responsable du service client",
} as const;

/** The rules of the shop. The agent applies them, it does not invent them. */
export const POLICY = {
  /** Days a customer has to send an order back, from its delivery. */
  returnDays: 30,
  /** From this order amount, in cents, a damaged item goes to a human. */
  escalationThreshold: 15_000,
  /** Working days before a late parcel is sent again or refunded. */
  lateGraceDays: 3,
  /** Working hours within which a human answers an escalated case. */
  humanAnswerHours: 24,
} as const;
