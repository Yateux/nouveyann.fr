/** "1,3 s": a simulated duration, from milliseconds. */
export function formatDuration(ms: number): string {
  return `${(ms / 1000).toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} s`;
}

/** "CM" for "Claire Martin": what goes in an avatar. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** The first lines of a mail, on one line, for the list. */
export function snippet(body: string): string {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^bonjour[ ,.!]*$/i.test(line))
    .join(" ")
    .slice(0, 140);
}
