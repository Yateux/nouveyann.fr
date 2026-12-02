import { daysBetween, formatDay } from "@/demo/lib/dates";
import { formatEuro } from "@/demo/lib/money";
import { POLICY, SHOP } from "@/demo/lib/support/company";
import type {
  Order,
  SupportDecision,
  Triage,
} from "@/demo/lib/support/types";

const plural = (count: number, word: string) =>
  `${count} ${word}${count > 1 ? "s" : ""}`;

function escalate(rule: string): SupportDecision {
  return {
    action: "escalade",
    label: "Transmis à un humain",
    rule,
    next: `Accusé de réception au client, dossier transmis à ${SHOP.manager} avec le résumé de l’agent.`,
    escalated: true,
  };
}

/**
 * From a triaged message and the order it names to what the shop does.
 * Plain rules on dates and amounts: the model has classified the message,
 * it has no say in what is granted.
 */
export function decideSupport(
  triage: Triage,
  order: Order | undefined,
  today: string,
): SupportDecision {
  if (!order) {
    return escalate(
      "Aucune commande ne correspond au message : sans commande, aucune règle ne s’applique.",
    );
  }

  switch (triage.category) {
    case "livraison": {
      if (order.status === "livrée" && order.deliveredOn) {
        return escalate(
          `La commande est notée livrée le ${formatDay(order.deliveredOn)} alors que le client ne l’a pas reçue : une enquête transporteur se décide avec un humain.`,
        );
      }
      const late = daysBetween(order.promisedOn, today);
      if (late <= 0) {
        return {
          action: "suivi",
          label: "Dans les délais",
          rule: `Expédiée le ${formatDay(order.shippedOn)}, livraison annoncée au plus tard le ${formatDay(order.promisedOn)} : le colis est encore dans les délais.`,
          next: "Réponse avec le numéro de suivi.",
          escalated: false,
        };
      }
      return {
        action: "suivi",
        label: "Retard confirmé",
        rule: `Expédiée le ${formatDay(order.shippedOn)}, livraison annoncée au plus tard le ${formatDay(order.promisedOn)} : le colis a ${plural(late, "jour")} de retard.`,
        next: `Réponse avec le numéro de suivi ; renvoi ou remboursement proposé si le colis n’arrive pas sous ${POLICY.lateGraceDays} jours ouvrés.`,
        escalated: false,
      };
    }

    case "retour": {
      if (!order.deliveredOn) {
        return escalate(
          "Demande de retour sur une commande pas encore livrée : le cas sort des règles.",
        );
      }
      const since = daysBetween(order.deliveredOn, today);
      if (since > POLICY.returnDays) {
        return escalate(
          `Livrée le ${formatDay(order.deliveredOn)}, il y a ${plural(since, "jour")} : hors du délai de retour de ${POLICY.returnDays} jours, une exception se décide avec un humain.`,
        );
      }
      return {
        action: "retour",
        label: "Retour accepté",
        rule: `Livrée le ${formatDay(order.deliveredOn)}, il y a ${plural(since, "jour")} : dans le délai de retour de ${POLICY.returnDays} jours.`,
        next: "Réponse avec l’étiquette de retour prépayée (simulée) ; remboursement à réception du colis.",
        escalated: false,
      };
    }

    case "facturation":
      return {
        action: "facture",
        label: "Facture disponible",
        rule: `La commande est payée et livrée : la facture ${order.invoiceNumber} existe et peut être renvoyée.`,
        next: `Réponse avec la facture ${order.invoiceNumber} en pièce jointe (simulée).`,
        escalated: false,
      };

    case "litige":
      if (order.total >= POLICY.escalationThreshold) {
        return escalate(
          `Produit signalé endommagé sur une commande de ${formatEuro(order.total)} : à partir de ${formatEuro(POLICY.escalationThreshold)}, un remboursement ne se décide pas sans un humain.`,
        );
      }
      return {
        action: "retour",
        label: "Remplacement proposé",
        rule: `Produit signalé endommagé sur une commande de ${formatEuro(order.total)}, sous le seuil de ${formatEuro(POLICY.escalationThreshold)} : remplacement ou remboursement au choix du client.`,
        next: "Réponse proposant le remplacement ou le remboursement, photos demandées.",
        escalated: false,
      };
  }
}
