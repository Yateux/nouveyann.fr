import { PAPERS } from "@/demo/lib/admin/fixtures";
import type { Paper } from "@/demo/lib/admin/types";
import type { Email } from "@/demo/lib/types";

/**
 * Reads a paper: what it is, who sent it, how much, by when. The one place
 * of the paperwork agent where an AI has a role; the reminders, the filing
 * and the checks against earlier bills are code.
 */
export interface PaperProvider {
  readonly name: string;
  read(email: Email): Promise<Paper>;
}

/** The provider of the demo: no model, it hands back the fixture. */
export class DemoPaperProvider implements PaperProvider {
  readonly name = "Lecture simulée (données fictives)";

  async read(email: Email): Promise<Paper> {
    const paper = PAPERS[email.id];
    if (!paper) throw new Error(`No fixture for the email "${email.id}".`);
    return structuredClone(paper);
  }
}
