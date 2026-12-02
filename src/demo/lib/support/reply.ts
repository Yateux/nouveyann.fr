import { formatDay } from "@/demo/lib/dates";
import { POLICY, SHOP } from "@/demo/lib/support/company";
import type {
  Order,
  SupportDecision,
  Triage,
} from "@/demo/lib/support/types";

/**
 * The draft of the answer to the customer. A template per action, filled
 * from the order and from the rule applied: no sentence in it is generated.
 */
export function draftSupportReply(
  triage: Triage,
  order: Order | undefined,
  decision: SupportDecision,
): string {
  const lines: string[] = [`Bonjour ${triage.client.name},`, ""];
  const reference = order ? ` ${order.number}` : "";

  switch (decision.action) {
    case "suivi":
      lines.push(
        `Merci pour votre message, et toutes mes excuses pour ce retard : votre commande${reference} aurait dû vous parvenir au plus tard le ${order ? formatDay(order.promisedOn) : ""}.`,
        "",
        `Elle a bien été expédiée le ${order ? formatDay(order.shippedOn) : ""} par ${order?.carrier} et elle est toujours en cours d’acheminement. Son numéro de suivi : ${order?.tracking}.`,
        "",
        `Si le colis ne vous est pas livré sous ${POLICY.lateGraceDays} jours ouvrés, écrivez-moi : je vous le renvoie ou je vous rembourse, selon votre préférence.`,
      );
      break;

    case "retour":
      lines.push(
        `Merci pour votre message. Bien sûr, vous pouvez nous renvoyer votre commande${reference} : vous êtes dans le délai de retour de ${POLICY.returnDays} jours.`,
        "",
        "Vous trouverez en pièce jointe une étiquette de retour prépayée. Il suffit de la coller sur le colis, dans son emballage d’origine, et de le déposer en point relais.",
        "",
        "Le remboursement est lancé dès réception du colis, sur le moyen de paiement utilisé à la commande.",
      );
      break;

    case "facture":
      lines.push(
        `Merci pour votre message. Vous trouverez en pièce jointe la facture ${order?.invoiceNumber} de votre commande${reference}.`,
        "",
        "Si votre comptable a besoin d’une mention particulière sur ce document, dites-le-moi et je vous en adresse une version corrigée.",
      );
      break;

    case "escalade":
      lines.push(
        `Je suis vraiment désolée de ce qui vous arrive avec votre commande${reference}, et je comprends votre agacement.`,
        "",
        `J’ai transmis votre dossier à ${SHOP.manager}, qui vous répondra personnellement sous ${POLICY.humanAnswerHours} heures ouvrées avec une solution.`,
        ...(triage.missing.length > 0
          ? [
              "",
              "Pour ne pas perdre de temps, pouvez-vous m’envoyer dès maintenant :",
              ...triage.missing.map((item) => `- ${item}`),
            ]
          : []),
      );
      break;
  }

  lines.push(
    "",
    "Bien cordialement,",
    SHOP.signature,
    `${SHOP.team}, ${SHOP.name} (${SHOP.fictional})`,
  );

  return lines.join("\n");
}

/** What goes with the answer, as a file name. Nothing is really attached. */
export function supportAttachment(
  order: Order | undefined,
  decision: SupportDecision,
): string | undefined {
  if (decision.action === "retour" && decision.label === "Retour accepté") {
    return `etiquette-retour-${order?.number ?? ""}.pdf`;
  }
  if (decision.action === "facture") return `${order?.invoiceNumber}.pdf`;
  return undefined;
}
