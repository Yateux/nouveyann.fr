import type { Email, Extraction } from "@/demo/lib/types";

/**
 * Reads a quote request out of an email. The only place of the application
 * where an AI has a role: everything after it (prices, totals, numbers,
 * documents) is plain code working on the `Extraction` it returns.
 *
 * The demo ships `DemoExtractionProvider`, which answers from fixtures. A
 * provider calling a real model implements the same method and nothing else
 * has to change.
 */
export interface ExtractionProvider {
  /** Shown in the agent log. */
  readonly name: string;
  extract(email: Email): Promise<Extraction>;
}
