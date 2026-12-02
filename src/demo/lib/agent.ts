import type { ExtractionProvider } from "@/demo/lib/extraction/provider";
import { yearOf } from "@/demo/lib/dates";
import { issueNumber, type Counters } from "@/demo/lib/numbering";
import { prepareOutcome } from "@/demo/lib/quote";
import { draftReply } from "@/demo/lib/reply";
import type { Email, Extraction, Outcome } from "@/demo/lib/types";

/** The steps of the agent, in order. The last one hands over to a human. */
export const STEPS = [
  { id: "read", label: "Lecture du mail" },
  { id: "extract", label: "Extraction de la demande" },
  { id: "quote", label: "Calcul du devis" },
  { id: "reply", label: "Brouillon de réponse" },
  { id: "await", label: "En attente de validation" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

/**
 * How long a step pretends to take, in milliseconds, between 500 and 1500.
 * Derived from the email and the step, so a run always reads the same.
 */
export function simulatedDuration(emailId: string, step: number): number {
  let hash = 2166136261;
  for (const char of `${emailId}:${step}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return 500 + ((hash >>> 0) % 21) * 50;
}

export type AgentResult = {
  extraction: Extraction;
  outcome: Outcome;
  reply: string;
  counters: Counters;
};

/** A quote number is taken only when a quote is issued: a visit uses none. */
export function decide(
  extraction: Extraction,
  context: { counters: Counters; today: string; vatRate: number },
): { outcome: Outcome; counters: Counters } {
  const issued = issueNumber(context.counters, "quote", yearOf(context.today));
  const outcome = prepareOutcome(extraction, {
    number: issued.number,
    today: context.today,
    vatRate: context.vatRate,
  });
  return {
    outcome,
    counters: outcome.kind === "quote" ? issued.counters : context.counters,
  };
}

/**
 * The whole agent for one email, without the waiting: extraction by the
 * provider, then the quote and the draft by code. It stops there, the draft
 * is never sent without a human.
 */
export async function processEmail(
  email: Email,
  provider: ExtractionProvider,
  context: { counters: Counters; today: string; vatRate: number },
): Promise<AgentResult> {
  const extraction = await provider.extract(email);
  const { outcome, counters } = decide(extraction, context);
  return {
    extraction,
    outcome,
    reply: draftReply(extraction, outcome),
    counters,
  };
}
