const DAY = 86_400_000;

function parse(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

/** Adds calendar days to an ISO day. */
export function addDays(day: string, count: number): string {
  return new Date(parse(day).getTime() + count * DAY)
    .toISOString()
    .slice(0, 10);
}

/** Adds working days (Monday to Friday) to an ISO day. */
export function addBusinessDays(day: string, count: number): string {
  let current = day;
  let left = count;
  while (left > 0) {
    current = addDays(current, 1);
    const weekday = parse(current).getUTCDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return current;
}

/** Whole days from one ISO day to another; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / DAY);
}

export function yearOf(day: string): number {
  return parse(day).getUTCFullYear();
}

const long = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const withWeekday = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** "11 janvier 2027" */
export function formatDay(day: string): string {
  return long.format(parse(day));
}

/** "mercredi 13 janvier à 9 h" */
export function formatSlot(slot: { day: string; hour: number }): string {
  return `${withWeekday.format(parse(slot.day))} à ${slot.hour} h`;
}
