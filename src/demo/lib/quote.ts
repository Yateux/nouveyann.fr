import { QUOTE_VALIDITY_DAYS } from "@/demo/lib/company";
import { addBusinessDays, addDays } from "@/demo/lib/dates";
import { computeTotals } from "@/demo/lib/money";
import { priceRequest } from "@/demo/lib/pricing";
import type { Extraction, Outcome } from "@/demo/lib/types";

/**
 * From an extracted request to what the company answers: a quote taken from
 * the price grid, or a visit when the work cannot be priced from an email.
 * `number` is only used when a quote is issued.
 */
export function prepareOutcome(
  extraction: Extraction,
  options: { number: string; today: string; vatRate: number },
): Outcome {
  const pricing = priceRequest(extraction.request.type);

  if (pricing.kind === "visit") {
    return {
      kind: "visit",
      appointment: {
        reason: pricing.reason,
        slots: [
          { day: addBusinessDays(options.today, 2), hour: 9 },
          { day: addBusinessDays(options.today, 4), hour: 14 },
        ],
      },
    };
  }

  return {
    kind: "quote",
    quote: {
      number: options.number,
      issuedOn: options.today,
      validUntil: addDays(options.today, QUOTE_VALIDITY_DAYS),
      validityDays: QUOTE_VALIDITY_DAYS,
      lines: pricing.lines,
      totals: computeTotals(pricing.lines, options.vatRate),
      note: pricing.note,
    },
  };
}
