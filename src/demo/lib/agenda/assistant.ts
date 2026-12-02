import { HOURS, WEEK, type Appointment } from "@/demo/lib/agenda/data";

export type VoiceIntent = "trouver" | "déplacer" | "lire" | "annuler";

export const VOICE_INTENT_LABELS: Record<VoiceIntent, string> = {
  trouver: "Trouver un créneau",
  déplacer: "Déplacer un rendez-vous",
  lire: "Lire l’agenda",
  annuler: "Annuler des rendez-vous",
};

/** What is understood from a spoken sentence, as fields code can use. */
export type Heard = {
  intent: VoiceIntent;
  who: string | null;
  /** ISO days the request is about. */
  days: string[];
  /** Minutes, for a slot to find. */
  duration: number | null;
  /** The part of the day asked for, as minutes from midnight. */
  window: { from: number; to: number } | null;
  /** ISO day to move to, for a move. */
  toDay: string | null;
  /** Between 0 and 1. */
  confidence: number;
};

export type Command = { id: string; text: string; heard: Heard };

/**
 * The sentences of the demo. Their `heard` is written by hand: it stands for
 * what speech recognition and a model would return, neither was called.
 */
export const COMMANDS: Command[] = [
  {
    id: "demain",
    text: "Qu’est-ce que j’ai demain ?",
    heard: {
      intent: "lire",
      who: null,
      days: ["2027-01-12"],
      duration: null,
      window: null,
      toDay: null,
      confidence: 0.97,
    },
  },
  {
    id: "creneau",
    text: "Trouve un créneau d’une heure pour Madame Roche cette semaine, plutôt le matin.",
    heard: {
      intent: "trouver",
      who: "Mme Roche",
      days: ["2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15"],
      duration: 60,
      window: { from: HOURS.open, to: HOURS.lunchStart },
      toDay: null,
      confidence: 0.93,
    },
  },
  {
    id: "decaler",
    text: "Décale le rendez-vous de Monsieur Petit de mardi à jeudi, même heure.",
    heard: {
      intent: "déplacer",
      who: "M. Petit",
      days: ["2027-01-12"],
      duration: null,
      window: null,
      toDay: "2027-01-14",
      confidence: 0.94,
    },
  },
  {
    id: "annuler",
    text: "Annule tous mes rendez-vous de vendredi après-midi.",
    heard: {
      intent: "annuler",
      who: null,
      days: ["2027-01-15"],
      duration: null,
      window: { from: HOURS.lunchEnd, to: HOURS.close },
      toDay: null,
      confidence: 0.95,
    },
  },
];

const weekday = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  timeZone: "UTC",
});
const dayMonth = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const dayName = (day: string) =>
  weekday.format(new Date(`${day}T00:00:00Z`));
export const dayLong = (day: string) =>
  dayMonth.format(new Date(`${day}T00:00:00Z`));

/** "9 h", "14 h 30" */
export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, "0")}`;
}

const byTime = (a: Appointment, b: Appointment) =>
  a.day === b.day ? a.start - b.start : a.day < b.day ? -1 : 1;

/** True when a slot is inside opening hours, off the lunch break, and free. */
export function isFree(
  appointments: Appointment[],
  day: string,
  start: number,
  duration: number,
  ignoreId?: string,
): boolean {
  const end = start + duration;
  if (start < HOURS.open || end > HOURS.close) return false;
  if (start < HOURS.lunchEnd && end > HOURS.lunchStart) return false;
  return !appointments.some(
    (other) =>
      other.id !== ignoreId &&
      other.day === day &&
      start < other.start + other.duration &&
      end > other.start,
  );
}

/** Every free start of a day for a duration, inside a window. */
export function freeStarts(
  appointments: Appointment[],
  day: string,
  duration: number,
  window: { from: number; to: number } = { from: HOURS.open, to: HOURS.close },
): number[] {
  const starts: number[] = [];
  for (let start = window.from; start + duration <= window.to; start += HOURS.step) {
    if (isFree(appointments, day, start, duration)) starts.push(start);
  }
  return starts;
}

/** What the agent proposes. Nothing here has touched the diary yet. */
export type Proposal =
  | {
      kind: "read";
      found: string;
      say: string;
      day: string;
      list: Appointment[];
    }
  | {
      kind: "slots";
      found: string;
      say: string;
      options: Appointment[];
    }
  | {
      kind: "move";
      found: string;
      say: string;
      from: Appointment;
      to: Appointment;
    }
  | {
      kind: "cancel";
      found: string;
      say: string;
      list: Appointment[];
    }
  | { kind: "none"; found: string; say: string };

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * From what was heard to a proposal. Code reading the diary: which slots are
 * free, which appointment is meant, what the nearest free time is. The
 * model said what was asked, it does not pick a time.
 */
export function propose(heard: Heard, appointments: Appointment[]): Proposal {
  switch (heard.intent) {
    case "lire": {
      const day = heard.days[0]!;
      const list = appointments.filter((a) => a.day === day).sort(byTime);
      if (list.length === 0) {
        return {
          kind: "read",
          day,
          list,
          found: `Aucun rendez-vous le ${dayLong(day)}.`,
          say: `Vous n’avez aucun rendez-vous ${dayName(day)}.`,
        };
      }
      const first = list[0]!;
      const last = list[list.length - 1]!;
      return {
        kind: "read",
        day,
        list,
        found: `${list.length} rendez-vous le ${dayLong(day)}.`,
        say: `Demain, ${dayLong(day)}, vous avez ${list.length} rendez-vous, de ${formatTime(first.start)} à ${formatTime(last.start + last.duration)}. Le premier : ${first.who} à ${formatTime(first.start)}. Je vous affiche la journée.`,
      };
    }

    case "trouver": {
      const duration = heard.duration ?? 30;
      const options: Appointment[] = [];
      // One slot a day, the earliest: three days to choose from, not three
      // times on the same morning.
      for (const day of heard.days) {
        const [start] = freeStarts(appointments, day, duration, heard.window ?? undefined);
        if (start !== undefined && options.length < 3) {
          options.push({
            id: `new-${day}-${start}`,
            day,
            start,
            duration,
            who: heard.who ?? "Patient",
            what: "Séance",
          });
        }
      }
      if (options.length === 0) {
        return {
          kind: "none",
          found: "Aucun créneau libre ne correspond dans la semaine.",
          say: "Je ne trouve aucun créneau libre qui corresponde cette semaine.",
        };
      }
      return {
        kind: "slots",
        options,
        found: `${options.length} ${options.length > 1 ? "créneaux libres" : "créneau libre"} de ${duration} minutes le matin, un par jour, le plus tôt possible.`,
        say: `J’ai ${options.length} créneaux d’une heure le matin pour ${heard.who} : ${options
          .map((o) => `${dayName(o.day)} à ${formatTime(o.start)}`)
          .join(", ")}. Lequel je réserve ?`,
      };
    }

    case "déplacer": {
      const from = appointments.find(
        (a) => a.who === heard.who && heard.days.includes(a.day),
      );
      if (!from || !heard.toDay) {
        return {
          kind: "none",
          found: `Aucun rendez-vous de ${heard.who} ce jour-là.`,
          say: `Je ne trouve pas de rendez-vous pour ${heard.who} ce jour-là.`,
        };
      }
      const same = isFree(appointments, heard.toDay, from.start, from.duration, from.id);
      // The same hour when it is free; otherwise the free start nearest to it.
      const start = same
        ? from.start
        : freeStarts(appointments, heard.toDay, from.duration).sort(
            // At equal distance, the later one: nobody is asked to come earlier.
            (a, b) => Math.abs(a - from.start) - Math.abs(b - from.start) || b - a,
          )[0];
      if (start === undefined) {
        return {
          kind: "none",
          found: `Aucun créneau libre ${dayName(heard.toDay)}.`,
          say: `${capitalize(dayName(heard.toDay))} est complet, je ne peux pas déplacer ce rendez-vous.`,
        };
      }
      const to = { ...from, day: heard.toDay, start };
      return {
        kind: "move",
        from,
        to,
        found: same
          ? `${from.who}, ${dayName(from.day)} à ${formatTime(from.start)} : ${dayName(to.day)} à la même heure est libre.`
          : `${from.who}, ${dayName(from.day)} à ${formatTime(from.start)} : ${dayName(to.day)} à ${formatTime(from.start)} est pris, le créneau libre le plus proche est ${formatTime(start)}.`,
        say: same
          ? `Je déplace ${from.who} de ${dayName(from.day)} à ${dayName(to.day)}, ${formatTime(start)}. Je confirme ?`
          : `${capitalize(dayName(to.day))} à ${formatTime(from.start)} est déjà pris. Je peux mettre ${from.who} à ${formatTime(start)} à la place. Je confirme ?`,
      };
    }

    case "annuler": {
      const day = heard.days[0]!;
      const window = heard.window ?? { from: HOURS.open, to: HOURS.close };
      const list = appointments
        .filter((a) => a.day === day && a.start >= window.from && a.start < window.to)
        .sort(byTime);
      if (list.length === 0) {
        return {
          kind: "none",
          found: `Aucun rendez-vous ${dayName(day)} après-midi.`,
          say: `Vous n’avez aucun rendez-vous ${dayName(day)} après-midi.`,
        };
      }
      return {
        kind: "cancel",
        list,
        found: `${list.length} rendez-vous ${dayName(day)} après ${formatTime(window.from)} : ${list.map((a) => a.who).join(", ")}.`,
        say: `Vous avez ${list.length} rendez-vous ${dayName(day)} après-midi : ${list
          .map((a) => `${a.who} à ${formatTime(a.start)}`)
          .join(", ")}. Je n’annule rien sans votre accord. Je les annule et je préviens les patients par SMS ?`,
      };
    }
  }
}

/** The diary once a proposal is accepted, and what changed in it. */
export function apply(
  appointments: Appointment[],
  proposal: Proposal,
  choice?: Appointment,
): { appointments: Appointment[]; changed: string[] } {
  switch (proposal.kind) {
    case "slots":
      if (!choice) return { appointments, changed: [] };
      return {
        appointments: [...appointments, choice].sort(byTime),
        changed: [choice.id],
      };
    case "move":
      return {
        appointments: appointments
          .map((a) => (a.id === proposal.from.id ? proposal.to : a))
          .sort(byTime),
        changed: [proposal.to.id],
      };
    case "cancel": {
      const gone = new Set(proposal.list.map((a) => a.id));
      return {
        appointments: appointments.filter((a) => !gone.has(a.id)),
        changed: [],
      };
    }
    default:
      return { appointments, changed: [] };
  }
}

export { WEEK };
