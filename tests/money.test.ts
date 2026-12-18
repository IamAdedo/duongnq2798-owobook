import { describe, it, expect } from "vitest";
import { toKobo, formatNaira, parseNairaText } from "@/lib/money";

describe("money", () => {
  it("converts naira to integer kobo", () => {
    expect(toKobo(45000)).toBe(4_500_000);
    expect(toKobo(4.5)).toBe(450);
    expect(toKobo(0.1 + 0.2)).toBe(30);
  });
  it("rejects negative or non-finite", () => {
    expect(() => toKobo(-1)).toThrow();
    expect(() => toKobo(Number.NaN)).toThrow();
  });
  it("formats", () => {
    expect(formatNaira(4_500_000)).toBe("₦45,000");
    expect(formatNaira(450)).toBe("₦4.50");
    expect(formatNaira(0)).toBe("₦0");
  });
  it("parses trader shorthand", () => {
    expect(parseNairaText("45k")).toBe(4_500_000);
    expect(parseNairaText("4.5k")).toBe(450_000);
    expect(parseNairaText("₦45,000")).toBe(4_500_000);
    expect(parseNairaText("1.2m")).toBe(120_000_000);
    expect(parseNairaText("abc")).toBeNull();
  });
});
