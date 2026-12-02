import type { Email, Extraction } from "@/demo/lib/types";
import { EXTRACTIONS } from "@/demo/lib/extraction/fixtures";
import type { ExtractionProvider } from "@/demo/lib/extraction/provider";

/**
 * The provider of the demo: no model, no network, no key. It hands back the
 * fixture written for the email it is given.
 */
export class DemoExtractionProvider implements ExtractionProvider {
  readonly name = "Extraction simulée (données fictives)";

  async extract(email: Email): Promise<Extraction> {
    const extraction = EXTRACTIONS[email.id];
    if (!extraction) {
      throw new Error(`No fixture for the email "${email.id}".`);
    }
    return structuredClone(extraction);
  }
}
