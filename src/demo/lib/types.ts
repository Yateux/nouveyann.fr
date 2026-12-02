export type RequestType =
  | "fuite"
  | "chauffe-eau"
  | "wc-suspendu"
  | "debouchage"
  | "renovation-sdb";

export type Urgency = "urgente" | "sous-48h" | "normale";

export type Email = {
  id: string;
  from: { name: string; email: string };
  subject: string;
  /** Time of arrival, as shown in the inbox. */
  receivedAt: string;
  body: string;
};

/** What is read out of one email. `null` means the email does not say. */
export type Extraction = {
  emailId: string;
  client: {
    name: string;
    email: string;
    phone: string | null;
    address: string | null;
    city: string | null;
  };
  request: {
    type: RequestType;
    description: string;
    urgency: Urgency;
    availability: string;
  };
  missing: string[];
  /** Between 0 and 1. */
  confidence: number;
};

/** Amounts are integers, in euro cents. */
export type QuoteLine = {
  id: string;
  label: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Totals = {
  /** VAT rate in percent: 10 for 10 %. */
  vatRate: number;
  subtotal: number;
  vat: number;
  total: number;
};

/** Dates are ISO days: "2027-01-11". */
export type Quote = {
  number: string;
  issuedOn: string;
  validUntil: string;
  validityDays: number;
  lines: QuoteLine[];
  totals: Totals;
  note?: string;
};

export type Appointment = {
  reason: string;
  /** Proposed slots, as ISO day + hour. */
  slots: { day: string; hour: number }[];
};

export type Outcome =
  | { kind: "quote"; quote: Quote }
  | { kind: "visit"; appointment: Appointment };

export type Invoice = {
  number: string;
  quoteNumber: string;
  issuedOn: string;
  dueOn: string;
  lines: QuoteLine[];
  totals: Totals;
};
