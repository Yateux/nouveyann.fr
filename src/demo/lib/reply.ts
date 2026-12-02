import { COMPANY } from "@/demo/lib/company";
import { formatDay, formatSlot } from "@/demo/lib/dates";
import { formatEuro, formatRate } from "@/demo/lib/money";
import { REQUEST_LABELS } from "@/demo/lib/pricing";
import type { Extraction, Outcome } from "@/demo/lib/types";

function missingBlock(extraction: Extraction, lead: string): string[] {
  if (extraction.missing.length === 0) return [];
  return [lead, ...extraction.missing.map((item) => `- ${item}`), ""];
}

/**
 * The draft of the answer to the customer. A template, filled from the
 * extraction and from the quote: no sentence in it is generated.
 */
export function draftReply(extraction: Extraction, outcome: Outcome): string {
  const subject = REQUEST_LABELS[extraction.request.type].toLowerCase();
  const lines: string[] = [`Bonjour ${extraction.client.name},`, ""];

  if (outcome.kind === "quote") {
    const { quote } = outcome;
    lines.push(
      `Merci pour votre demande (${subject}). Vous trouverez ci-dessous notre devis ${quote.number}, valable ${quote.validityDays} jours, jusqu’au ${formatDay(quote.validUntil)}.`,
      "",
      ...quote.lines.map(
        (line) => `- ${line.label} : ${formatEuro(line.total)} HT`,
      ),
      "",
      `Total : ${formatEuro(quote.totals.subtotal)} HT, soit ${formatEuro(quote.totals.total)} TTC (TVA ${formatRate(quote.totals.vatRate)}).`,
      ...(quote.note ? [quote.note] : []),
      "",
      ...missingBlock(
        extraction,
        "Pour préparer l’intervention, pouvez-vous me préciser :",
      ),
      `J’ai bien noté vos disponibilités : ${extraction.request.availability.toLowerCase()}. Dès votre accord sur ce devis, je vous confirme un créneau.`,
    );
  } else {
    const { appointment } = outcome;
    lines.push(
      `Merci pour votre demande (${subject}). ${appointment.reason}`,
      "",
      "Je vous propose de passer voir les lieux, sans engagement. Deux créneaux possibles :",
      ...appointment.slots.map((slot) => `- ${formatSlot(slot)}`),
      "",
      ...missingBlock(
        extraction,
        "Pour préparer cette visite, pouvez-vous m’envoyer :",
      ),
      "Le devis détaillé vous sera adressé après la visite.",
    );
  }

  lines.push(
    "",
    "Cordialement,",
    COMPANY.signature,
    `${COMPANY.name} (${COMPANY.fictional})`,
    COMPANY.phone,
  );

  return lines.join("\n");
}
