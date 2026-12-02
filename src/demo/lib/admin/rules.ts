import { FOLDERS, HABITS, LAST_BILLED } from "@/demo/lib/admin/owner";
import type { Paper, Plan, PlanAction } from "@/demo/lib/admin/types";
import { addDays, formatDay } from "@/demo/lib/dates";
import { formatEuro } from "@/demo/lib/money";

/** A reminder never lands in the past: at the earliest, tomorrow. */
function reminderDay(target: string, daysBefore: number, today: string): string {
  const day = addDays(target, -daysBefore);
  return day > today ? day : addDays(today, 1);
}

/**
 * From a paper that has been read to what is done with it: where it is
 * filed, what goes in the calendar, and whether a human should look first.
 * Plain rules on dates and amounts.
 */
export function planPaper(paper: Paper, today: string): Plan {
  if (paper.kind === "publicité") {
    return {
      verdict: "Aucune action",
      attention: false,
      checks: ["Message publicitaire : ni montant, ni échéance, rien à payer."],
      actions: [{ kind: "archive" }],
    };
  }

  const checks: string[] = [];
  const actions: PlanAction[] = [];
  let attention = false;
  const amount = paper.amount === null ? "" : formatEuro(paper.amount);

  const previous = LAST_BILLED[paper.issuer];
  if (previous !== undefined && paper.amount !== null) {
    const rise = (paper.amount - previous) / previous;
    const percent = Math.round(Math.abs(rise) * 100);
    if (rise > HABITS.unusualRise) {
      attention = true;
      checks.push(
        `Montant inhabituel : +${percent} % par rapport au précédent (${formatEuro(previous)}). Au-delà de +${Math.round(HABITS.unusualRise * 100)} %, à vérifier avant de payer.`,
      );
    } else {
      checks.push(
        `Montant cohérent avec le précédent (${formatEuro(previous)}, ${rise >= 0 ? "+" : "−"}${percent} %).`,
      );
    }
  } else if (paper.amount !== null) {
    checks.push("Premier montant connu pour cet émetteur : rien à comparer.");
  }

  if (paper.dueOn && paper.payment === "prélèvement automatique") {
    checks.push(
      `Prélèvement automatique le ${formatDay(paper.dueOn)} : rien à payer à la main, le solde est à vérifier ${HABITS.debitCheckDays} jours avant.`,
    );
    actions.push({
      kind: "agenda",
      title: `Vérifier le solde avant le prélèvement ${paper.issuer} (${amount})`,
      day: reminderDay(paper.dueOn, HABITS.debitCheckDays, today),
    });
  } else if (paper.dueOn) {
    checks.push(
      `À payer au plus tard le ${formatDay(paper.dueOn)} : rappel ${HABITS.reminderDays} jours avant.`,
    );
    actions.push({
      kind: "agenda",
      title: `Payer ${paper.issuer} : ${amount}`,
      day: reminderDay(paper.dueOn, HABITS.reminderDays, today),
    });
  }

  if (paper.cancelBy) {
    checks.push(
      `Contrat reconduit automatiquement : résiliation possible jusqu’au ${formatDay(paper.cancelBy)}.`,
    );
    actions.push({
      kind: "agenda",
      title: `Dernier délai pour résilier ${paper.issuer}`,
      day: reminderDay(paper.cancelBy, HABITS.reminderDays, today),
    });
  }

  actions.push({
    kind: "classement",
    folder: FOLDERS[paper.issuer] ?? "À trier",
  });

  return {
    verdict: attention
      ? "À vérifier avant paiement"
      : paper.payment === "prélèvement automatique"
        ? "Prélèvement à venir"
        : "À payer",
    attention,
    checks,
    actions,
  };
}
