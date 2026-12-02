/** The person of the paperwork demo. Made up, like everyone writing to her. */
export const OWNER = {
  name: "Léa Fontaine",
  fictional: "personne fictive",
  activity: "Graphiste indépendante",
  email: "lea@fontaine-studio.example",
} as const;

/** Her rules. The agent applies them, it does not invent them. */
export const HABITS = {
  /** Days before a payment is due that the reminder is set. */
  reminderDays: 5,
  /** Days before a direct debit that the balance is checked. */
  debitCheckDays: 2,
  /** Above this rise against the previous bill, a human looks first. */
  unusualRise: 0.25,
} as const;

/** Where each sender's papers go. */
export const FOLDERS: Record<string, string> = {
  "Volta Énergie": "Factures › Énergie",
  "Assurances Mérieux": "Assurances › Responsabilité civile pro",
  "Caisse des indépendants": "Cotisations › 2027",
};

/** The last amount billed by each sender, in cents: what a rise is read against. */
export const LAST_BILLED: Record<string, number> = {
  "Volta Énergie": 12_140,
  "Assurances Mérieux": 39_800,
};
