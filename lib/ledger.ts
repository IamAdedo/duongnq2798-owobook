import type { Entry, Customer, Debtor, Summary } from "./types";

const DAY = 86_400_000;

export function debtors(entries: Entry[], customers: Customer[], todayKey: string): Debtor[] {
  const byId = new Map(customers.map((c) => [c.id, c]));
  const acc = new Map<string, { owed: number; due: string | null }>();
  // Walk in time order: once a customer's balance is cleared, old due dates no longer apply.
  const ordered = [...entries].sort((p, q) => p.createdAt.localeCompare(q.createdAt));
  for (const x of ordered) {
    if (!x.customerId) continue;
    const a = acc.get(x.customerId) ?? { owed: 0, due: null };
    if (x.type === "credit_given") {
      if (a.owed <= 0) a.due = null;
      a.owed += x.amountKobo;
      if (x.dueDate && (!a.due || x.dueDate < a.due)) a.due = x.dueDate;
    } else if (x.type === "payment_received") {
      a.owed -= x.amountKobo;
      if (a.owed <= 0) a.due = null;
    }
    acc.set(x.customerId, a);
  }
  const today = Date.parse(todayKey + "T00:00:00Z");
  const out: Debtor[] = [];
  for (const [customerId, a] of acc) {
    const c = byId.get(customerId);
    if (!c || a.owed <= 0) continue;
    const overdueDays = a.due ? Math.max(0, Math.round((today - Date.parse(a.due + "T00:00:00Z")) / DAY)) : 0;
    out.push({ customerId, name: c.name, phone: c.phone, owedKobo: a.owed, creditKobo: 0, earliestDue: a.due, overdueDays });
  }
  return out.sort((p, q) => q.overdueDays - p.overdueDays || q.owedKobo - p.owedKobo);
}

export function summarize(entries: Entry[], range: { from: Date; to: Date }, allEntries: Entry[]): Summary {
  let salesKobo = 0, purchasesKobo = 0, expensesKobo = 0;
  const items = new Map<string, { item: string; quantity: number; unit: string | null; salesKobo: number }>();
  for (const x of entries) {
    if (x.type === "sale") {
      salesKobo += x.amountKobo;
      if (x.item) {
        const key = x.item.toLowerCase();
        const it = items.get(key) ?? { item: x.item[0].toUpperCase() + x.item.slice(1), quantity: 0, unit: x.unit, salesKobo: 0 };
        it.quantity += x.quantity ?? 0;
        it.salesKobo += x.amountKobo;
        items.set(key, it);
      }
    } else if (x.type === "purchase") purchasesKobo += x.amountKobo;
    else if (x.type === "expense") expensesKobo += x.amountKobo;
  }
  const perCustomer = new Map<string, number>();
  for (const x of allEntries) {
    if (!x.customerId || new Date(x.createdAt) >= range.to) continue;
    const v = perCustomer.get(x.customerId) ?? 0;
    if (x.type === "credit_given") perCustomer.set(x.customerId, v + x.amountKobo);
    if (x.type === "payment_received") perCustomer.set(x.customerId, v - x.amountKobo);
  }
  let owedKobo = 0;
  for (const v of perCustomer.values()) if (v > 0) owedKobo += v;
  return {
    salesKobo, purchasesKobo, expensesKobo,
    profitKobo: salesKobo - purchasesKobo - expensesKobo,
    owedKobo, entryCount: entries.length,
    topItems: [...items.values()].sort((a, b) => b.salesKobo - a.salesKobo).slice(0, 3),
  };
}
