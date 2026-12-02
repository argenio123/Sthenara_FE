/** "₱5,000": peso sign, comma thousands, no decimals (02-voice-rules). */
export function formatPeso(n: number): string {
  return "₱" + Math.round(n).toLocaleString("en-US");
}

export function formatNights(n: number): string {
  return `${n} ${n === 1 ? "night" : "nights"}`;
}

/** "about 2 hours from Manila" -> "About 2 hours from Manila", for a fact that starts a line. */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
