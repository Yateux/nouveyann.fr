/** The practice of the voice demo. Made up, like its patients. */
export const PRACTICE = {
  name: "Cabinet Lenoir",
  fictional: "cabinet fictif",
  activity: "Kinésithérapie",
  owner: "Claire Lenoir",
} as const;

/** Minutes from midnight. */
export const HOURS = {
  open: 9 * 60,
  close: 18 * 60,
  lunchStart: 12 * 60 + 30,
  lunchEnd: 13 * 60 + 30,
  /** The grid and the search both move by half hours. */
  step: 30,
} as const;

/** The week on screen: Monday to Friday, the demo's own. */
export const WEEK = [
  "2027-01-11",
  "2027-01-12",
  "2027-01-13",
  "2027-01-14",
  "2027-01-15",
] as const;

export type Appointment = {
  id: string;
  day: string;
  /** Minutes from midnight. */
  start: number;
  duration: number;
  who: string;
  what: string;
};

const at = (hour: number, minutes = 0) => hour * 60 + minutes;

/** The diary as the week starts: what the database would return. */
export const APPOINTMENTS: Appointment[] = [
  { id: "a1", day: "2027-01-11", start: at(9), duration: 60, who: "M. Garnier", what: "Rééducation genou" },
  { id: "a2", day: "2027-01-11", start: at(10, 30), duration: 30, who: "Mme Caron", what: "Suivi" },
  { id: "a3", day: "2027-01-11", start: at(14), duration: 60, who: "M. Aubry", what: "Bilan" },
  { id: "a4", day: "2027-01-12", start: at(9), duration: 60, who: "Mme Diallo", what: "Rééducation épaule" },
  { id: "a5", day: "2027-01-12", start: at(11), duration: 30, who: "M. Besson", what: "Suivi" },
  { id: "a6", day: "2027-01-12", start: at(14), duration: 30, who: "M. Petit", what: "Suivi lombaires" },
  { id: "a7", day: "2027-01-12", start: at(16), duration: 30, who: "Mme Lefort", what: "Suivi" },
  { id: "a8", day: "2027-01-13", start: at(9), duration: 90, who: "M. Garnier", what: "Rééducation genou" },
  { id: "a9", day: "2027-01-13", start: at(15), duration: 60, who: "Mme Diallo", what: "Rééducation épaule" },
  { id: "a10", day: "2027-01-14", start: at(10), duration: 60, who: "M. Aubry", what: "Rééducation" },
  { id: "a11", day: "2027-01-14", start: at(14), duration: 30, who: "Mme Caron", what: "Suivi" },
  { id: "a12", day: "2027-01-15", start: at(9, 30), duration: 60, who: "M. Besson", what: "Bilan" },
  { id: "a13", day: "2027-01-15", start: at(14), duration: 30, who: "Mme Lefort", what: "Suivi" },
  { id: "a14", day: "2027-01-15", start: at(15), duration: 60, who: "M. Garnier", what: "Rééducation genou" },
  { id: "a15", day: "2027-01-15", start: at(16, 30), duration: 30, who: "Mme Diallo", what: "Suivi" },
];
