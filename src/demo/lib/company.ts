/**
 * The company of the demo. Everything here is made up: the identifiers are
 * zeros on purpose, the phone number sits in the range reserved for fiction
 * and the domain is a reserved one.
 */
export const COMPANY = {
  name: "Plomberie Dubois",
  fictional: "entreprise fictive",
  legalForm: "SARL au capital de 10 000 €",
  address: "1 rue de l’Exemple, 69000 Lyon",
  siret: "000 000 000 00000",
  rcs: "RCS Lyon 000 000 000",
  vatNumber: "FR00 000000000",
  phone: "01 99 00 12 34",
  email: "contact@plomberie-dubois.example",
  insurance: "Assurance décennale : Assureur Fictif, contrat n° 000000, France",
  signature: "Julien Dubois",
} as const;

/**
 * The demo runs on a fixed day, so that numbers, validity and reminders read
 * the same for every visitor.
 */
export const DEMO_TODAY = "2027-01-11";

/** VAT rate applied by default, in percent. Renovation work in a home. */
export const DEFAULT_VAT_RATE = 10;

/** The rates offered in the settings of the demo. */
export const VAT_RATES = [5.5, 10, 20] as const;

export const QUOTE_VALIDITY_DAYS = 30;
export const PAYMENT_TERM_DAYS = 30;
