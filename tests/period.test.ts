import { describe, it, expect } from "vitest";
import { resolvePeriod, lagosDateKey } from "@/lib/period";

describe("period (Africa/Lagos, UTC+1)", () => {
  it("today at 23:30 WAT", () => {
    const now = new Date("2026-12-18T22:30:00Z");
    const p = resolvePeriod("today", now);
    expect(p.from.toISOString()).toBe("2026-12-17T23:00:00.000Z");
    expect(p.to.toISOString()).toBe("2026-12-18T23:00:00.000Z");
  });
  it("today at 00:10 WAT is the new day", () => {
    const now = new Date("2026-12-18T23:10:00Z");
    expect(lagosDateKey(now)).toBe("2026-12-19");
    expect(resolvePeriod("today", now).from.toISOString()).toBe("2026-12-18T23:00:00.000Z");
  });
  it("this_week starts Monday WAT", () => {
    const now = new Date("2026-12-18T10:00:00Z");
    expect(resolvePeriod("this_week", now).from.toISOString()).toBe("2026-12-13T23:00:00.000Z");
  });
  it("last_7_days covers 7 Lagos days ending today", () => {
    const p = resolvePeriod("last_7_days", new Date("2026-12-18T10:00:00Z"));
    expect(p.from.toISOString()).toBe("2026-12-11T23:00:00.000Z");
  });
  it("this_month starts on the 1st WAT", () => {
    expect(resolvePeriod("this_month", new Date("2026-12-18T10:00:00Z")).from.toISOString()).toBe("2026-11-30T23:00:00.000Z");
  });
});
