import { describe, it, expect } from "vitest";
import { parseProposeInput, toolJsonSchemas } from "@/lib/agent/schemas";

describe("propose_entries input", () => {
  it("accepts a credit sale split", () => {
    const r = parseProposeInput({ entries: [
      { type: "sale", item: "rice", quantity: 3, unit: "bag", amount_naira: 45000, customer_name: "Mama Ngozi" },
      { type: "credit_given", amount_naira: 25000, customer_name: "Mama Ngozi", due_date: "2026-12-25" },
    ] });
    expect(r.ok).toBe(true);
  });
  it("requires a customer on credit and payments", () => {
    const r = parseProposeInput({ entries: [{ type: "credit_given", amount_naira: 25000 }] });
    expect(r).toEqual({ ok: false, error: expect.stringContaining("customer_name") });
  });
  it("rejects zero/negative amounts and empty lists", () => {
    expect(parseProposeInput({ entries: [{ type: "sale", amount_naira: 0 }] }).ok).toBe(false);
    expect(parseProposeInput({ entries: [] }).ok).toBe(false);
  });
  it("rejects malformed due dates", () => {
    expect(parseProposeInput({ entries: [{ type: "credit_given", amount_naira: 1, customer_name: "A", due_date: "Friday" }] }).ok).toBe(false);
  });
  it("exposes object JSON schemas without $schema", () => {
    expect(toolJsonSchemas.propose_entries).toMatchObject({ type: "object" });
    expect("$schema" in toolJsonSchemas.propose_entries).toBe(false);
  });
});
