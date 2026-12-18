import { describe, it, expect } from "vitest";
import { createMemoryRepo } from "@/lib/repo/memory";
import { seedDemoShop } from "@/lib/demo/seed";
import { debtors } from "@/lib/ledger";

describe("demo seed", () => {
  it("creates a week of example trading with at least two debtors", async () => {
    const now = new Date("2026-12-18T15:00:00Z");
    const repo = createMemoryRepo(() => now);
    await seedDemoShop(repo, "s", now);
    const entries = await repo.listEntries("s");
    expect(entries.length).toBeGreaterThanOrEqual(25);
    const ds = debtors(entries, await repo.listCustomers("s"), "2026-12-18");
    expect(ds.map((d) => d.name).sort()).toEqual(["Aunty Ada", "Brother Tunde", "Mama Ngozi"]);
    expect(ds.find((d) => d.name === "Brother Tunde")).toMatchObject({ owedKobo: 1_200_000, overdueDays: 3 });
    expect(ds.find((d) => d.name === "Aunty Ada")?.owedKobo).toBe(500_000);
  });
  it("never dates entries in the future, even early in the morning", async () => {
    const now = new Date("2026-12-18T06:00:00Z");
    const repo = createMemoryRepo(() => now);
    await seedDemoShop(repo, "s", now);
    for (const e of await repo.listEntries("s")) expect(new Date(e.createdAt).getTime()).toBeLessThan(now.getTime());
  });
});
