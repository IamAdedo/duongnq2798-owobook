import { describe, it, expect } from "vitest";
import { createMemoryRepo } from "@/lib/repo/memory";
import type { ProposedEntry } from "@/lib/types";

const pe = (p: Partial<ProposedEntry>): ProposedEntry => ({
  type: "sale", item: null, quantity: null, unit: null, amountKobo: 100, customerName: null,
  customerId: null, isNewCustomer: false, dueDate: null, note: null, ...p,
});

describe("memory repo", () => {
  it("confirm is idempotent", async () => {
    const r = createMemoryRepo();
    const p = await r.createProposal("s", "line", [pe({ amountKobo: 4_500_000 })]);
    const a = await r.confirmProposal("s", p.id);
    const b = await r.confirmProposal("s", p.id);
    expect(b.map((x) => x.id)).toEqual(a.map((x) => x.id));
    expect(await r.listEntries("s")).toHaveLength(1);
  });
  it("merges customers by normalized name", async () => {
    const r = createMemoryRepo();
    const c1 = await r.findOrCreateCustomer("s", "Mama Ngozi");
    const c2 = await r.findOrCreateCustomer("s", " mama  ngozi ");
    expect(c2.id).toBe(c1.id);
  });
  it("links confirmed credit to one customer across spellings", async () => {
    const r = createMemoryRepo();
    const p = await r.createProposal("s", "x", [
      pe({ type: "credit_given", customerName: "Mama Ngozi" }),
      pe({ type: "credit_given", customerName: "mama ngozi" }),
    ]);
    const written = await r.confirmProposal("s", p.id);
    expect(new Set(written.map((w) => w.customerId)).size).toBe(1);
    expect(await r.listCustomers("s")).toHaveLength(1);
  });
  it("isolates shops", async () => {
    const r = createMemoryRepo();
    const p = await r.createProposal("s1", "x", [pe({})]);
    await expect(r.confirmProposal("s2", p.id)).rejects.toThrow("ProposalNotFound");
  });
});
