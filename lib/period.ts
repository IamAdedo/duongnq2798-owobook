export type PeriodName = "today" | "yesterday" | "this_week" | "last_7_days" | "this_month";

const OFFSET_MS = 60 * 60 * 1000; // WAT = UTC+1, no DST
const DAY = 24 * 60 * 60 * 1000;

function lagosMidnight(d: Date): number {
  return Math.floor((d.getTime() + OFFSET_MS) / DAY) * DAY - OFFSET_MS;
}

export function lagosDateKey(d: Date): string {
  return new Date(d.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

export function resolvePeriod(name: PeriodName, now: Date): { from: Date; to: Date } {
  const today = lagosMidnight(now);
  const tomorrow = today + DAY;
  switch (name) {
    case "today":
      return { from: new Date(today), to: new Date(tomorrow) };
    case "yesterday":
      return { from: new Date(today - DAY), to: new Date(today) };
    case "last_7_days":
      return { from: new Date(today - 6 * DAY), to: new Date(tomorrow) };
    case "this_week": {
      const sinceMon = (new Date(today + OFFSET_MS).getUTCDay() + 6) % 7;
      return { from: new Date(today - sinceMon * DAY), to: new Date(tomorrow) };
    }
    case "this_month": {
      const l = new Date(today + OFFSET_MS);
      return { from: new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), 1) - OFFSET_MS), to: new Date(tomorrow) };
    }
  }
}
