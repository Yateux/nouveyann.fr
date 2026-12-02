export type DocumentKind = "quote" | "invoice";

const PREFIX: Record<DocumentKind, string> = { quote: "DEV", invoice: "FAC" };

/** How many documents of each kind have been issued so far. */
export type Counters = Record<DocumentKind, number>;

export const NO_DOCUMENTS: Counters = { quote: 0, invoice: 0 };

/** "DEV-2027-0001": prefix, year, then a sequence on four digits at least. */
export function formatNumber(
  kind: DocumentKind,
  year: number,
  sequence: number,
): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new RangeError(`Invalid sequence: ${sequence}`);
  }
  return `${PREFIX[kind]}-${year}-${String(sequence).padStart(4, "0")}`;
}

/**
 * Issues the next number of a kind. The sequence has no gap and never goes
 * back, which is what an invoice numbering has to guarantee.
 */
export function issueNumber(
  counters: Counters,
  kind: DocumentKind,
  year: number,
): { number: string; counters: Counters } {
  const sequence = counters[kind] + 1;
  return {
    number: formatNumber(kind, year, sequence),
    counters: { ...counters, [kind]: sequence },
  };
}
