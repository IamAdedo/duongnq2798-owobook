export function toKobo(naira: number): number {
  if (!Number.isFinite(naira) || naira < 0) throw new Error(`Invalid amount: ${naira}`);
  const k = Math.round(naira * 100);
  if (!Number.isSafeInteger(k)) throw new Error("Amount too large");
  return k;
}

export function formatNaira(kobo: number): string {
  const whole = kobo % 100 === 0;
  return "₦" + (kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
}

export function parseNairaText(s: string): number | null {
  const m = s.trim().toLowerCase().replace(/[₦,\s]|naira|ngn/g, "").match(/^(\d+(?:\.\d+)?)([km]?)$/);
  if (!m) return null;
  const mult = m[2] === "k" ? 1_000 : m[2] === "m" ? 1_000_000 : 1;
  return toKobo(parseFloat(m[1]) * mult);
}
