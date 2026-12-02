import { COMPANY, PAYMENT_TERM_DAYS } from "@/demo/lib/company";
import { addDays, formatDay } from "@/demo/lib/dates";
import type { Invoice, Quote } from "@/demo/lib/types";

/** The invoice of a signed quote: same lines, same amounts, its own number. */
export function buildInvoice(
  quote: Quote,
  options: { number: string; today: string },
): Invoice {
  return {
    number: options.number,
    quoteNumber: quote.number,
    issuedOn: options.today,
    dueOn: addDays(options.today, PAYMENT_TERM_DAYS),
    lines: quote.lines,
    totals: quote.totals,
  };
}

/** The legal notices printed at the foot of an invoice. */
export function invoiceMentions(invoice: Invoice): string[] {
  return [
    `Facture correspondant au devis ${invoice.quoteNumber}, accepté par le client.`,
    `Date d’échéance : ${formatDay(invoice.dueOn)} (paiement à ${PAYMENT_TERM_DAYS} jours). Pas d’escompte pour paiement anticipé.`,
    "En cas de retard de paiement : pénalités au taux de trois fois le taux d’intérêt légal, et indemnité forfaitaire de 40 € pour frais de recouvrement due par les clients professionnels.",
    `${COMPANY.name}, ${COMPANY.legalForm}. SIRET ${COMPANY.siret}, ${COMPANY.rcs}. TVA intracommunautaire ${COMPANY.vatNumber}.`,
    `${COMPANY.insurance}.`,
  ];
}
