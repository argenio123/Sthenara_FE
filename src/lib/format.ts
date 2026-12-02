/** "₱5,000": peso sign, comma thousands, no decimals (02-voice-rules). */
export function formatPeso(n: number): string {
  return "₱" + Math.round(n).toLocaleString("en-US");
}

export function formatNights(n: number): string {
  return `${n} ${n === 1 ? "night" : "nights"}`;
}
