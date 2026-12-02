import type { QuoteLine, Totals } from "@/demo/lib/types";

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

/** Formats cents as euros: 18000 → "180,00 €". */
export function formatEuro(cents: number): string {
  return euro.format(cents / 100);
}

/** "10 %", "5,5 %" */
export function formatRate(rate: number): string {
  return `${rate.toLocaleString("fr-FR")} %`;
}

/** VAT on an amount in cents, rounded to the cent. */
export function vatOf(subtotal: number, vatRate: number): number {
  // Rates are percentages with at most one decimal: working in tenths of a
  // percent keeps the product an integer before the single rounding.
  return Math.round((subtotal * Math.round(vatRate * 10)) / 1000);
}

export function computeTotals(lines: QuoteLine[], vatRate: number): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const vat = vatOf(subtotal, vatRate);
  return { vatRate, subtotal, vat, total: subtotal + vat };
}
