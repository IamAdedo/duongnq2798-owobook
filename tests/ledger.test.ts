import { describe, it, expect } from "vitest";
import { debtors, summarize } from "@/lib/ledger";
import { normalizeName } from "@/lib/names";
import type { Entry, Customer } from "@/lib/types";

let n = 0;
const e = (p: Partial<Entry>): Entry => ({
  id: `e${++n}`, shopId: "s", type: "sale", item: null, quantity: null, unit: null,
  amountKobo: 0, customerId: null, dueDate: null, rawText: null, proposalId: `p${n}`,
  createdAt: "2026-12-18T10:00:00Z", ...p,
});
const customers: Customer[] = [
  { id: "c1", shopId: "s", name: "Mama Ngozi", phone: "2348030000000" },
  { id: "c2", shopId: "s", name: "Brother Tunde", phone: null },
];

describe("normalizeName", () => {
  it("folds case, spaces and punctuation", () => {
    expect(normalizeName("  mama  Ngozi. ")).toBe("mama ngozi");
    expect(normalizeName("MAMA NGOZI")).toBe(normalizeName("Mama Ngozi"));
  });
});

describe("debtors", () => {
  it("a debt paid off does not lend its old due date to a new one", () => {
    const list = debtors([
      e({ type: "credit_given", customerId: "c2", amountKobo: 1_200_000, dueDate: "2026-12-15", createdAt: "2026-12-12T10:00:00Z" }),
      e({ type: "payment_received", customerId: "c2", amountKobo: 1_200_000, createdAt: "2026-12-16T10:00:00Z" }),
      e({ type: "credit_given", customerId: "c2", amountKobo: 500_000, dueDate: "2026-12-25", createdAt: "2026-12-17T10:00:00Z" }),
    ], customers, "2026-12-18");
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ owedKobo: 500_000, earliestDue: "2026-12-25", overdueDays: 0 });
  });

  it("sums credit minus payments per customer", () => {
    const list = debtors([
      e({ type: "credit_given", customerId: "c1", amountKobo: 2_500_000, dueDate: "2026-12-19" }),
      e({ type: "payment_received", customerId: "c1", amountKobo: 500_000 }),
    ], customers, "2026-12-18");
    expect(list).toEqual([expect.objectContaining({ customerId: "c1", owedKobo: 2_000_000, overdueDays: 0 })]);
  });
  it("floors overpayment at zero", () => {
    const list = debtors([
      e({ type: "credit_given", customerId: "c2", amountKobo: 1_200_000 }),
      e({ type: "payment_received", customerId: "c2", amountKobo: 1_500_000 }),
    ], customers, "2026-12-18");
    expect(list).toEqual([]);
  });
  it("orders overdue first", () => {
    const list = debtors([
      e({ type: "credit_given", customerId: "c1", amountKobo: 9_000_000, dueDate: "2026-12-20" }),
      e({ type: "credit_given", customerId: "c2", amountKobo: 100_000, dueDate: "2026-12-15" }),
    ], customers, "2026-12-18");
    expect(list.map((d) => d.customerId)).toEqual(["c2", "c1"]);
    expect(list[0].overdueDays).toBe(3);
  });
});

describe("summarize", () => {
  const range = { from: new Date("2026-12-17T23:00:00Z"), to: new Date("2026-12-18T23:00:00Z") };
  it("computes sales, costs, profit, top items", () => {
    const all = [
      e({ type: "sale", item: "Rice", quantity: 3, unit: "bag", amountKobo: 4_500_000 }),
      e({ type: "sale", item: "rice", quantity: 2, unit: "bag", amountKobo: 3_000_000 }),
      e({ type: "sale", item: "Oil", quantity: 1, unit: "keg", amountKobo: 1_000_000 }),
      e({ type: "purchase", item: "Rice", amountKobo: 5_000_000 }),
      e({ type: "expense", item: "Transport", amountKobo: 200_000 }),
      e({ type: "credit_given", customerId: "c1", amountKobo: 2_500_000 }),
      e({ type: "sale", amountKobo: 999, createdAt: "2026-12-17T10:00:00Z" }),
    ];
    const inRange = all.filter((x) => new Date(x.createdAt) >= range.from && new Date(x.createdAt) < range.to);
    const s = summarize(inRange, range, all);
    expect(s.salesKobo).toBe(8_500_000);
    expect(s.purchasesKobo).toBe(5_000_000);
    expect(s.expensesKobo).toBe(200_000);
    expect(s.profitKobo).toBe(3_300_000);
    expect(s.owedKobo).toBe(2_500_000);
    expect(s.entryCount).toBe(6);
    expect(s.topItems[0]).toEqual({ item: "Rice", quantity: 5, unit: "bag", salesKobo: 7_500_000 });
  });
});
