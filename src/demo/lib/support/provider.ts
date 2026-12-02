import type { Email } from "@/demo/lib/types";
import { TRIAGES } from "@/demo/lib/support/fixtures";
import type { Triage } from "@/demo/lib/support/types";

/**
 * Reads a customer message: its subject, the order it names, its tone. The
 * one place of the support agent where an AI has a role; finding the order
 * and deciding what is granted is code.
 */
export interface TriageProvider {
  readonly name: string;
  triage(email: Email): Promise<Triage>;
}

/** The provider of the demo: no model, it hands back the fixture. */
export class DemoTriageProvider implements TriageProvider {
  readonly name = "Classement simulé (données fictives)";

  async triage(email: Email): Promise<Triage> {
    const triage = TRIAGES[email.id];
    if (!triage) throw new Error(`No fixture for the email "${email.id}".`);
    return structuredClone(triage);
  }
}
