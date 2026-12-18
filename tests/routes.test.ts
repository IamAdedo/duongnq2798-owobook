import { describe, it, expect, vi } from "vitest";

process.env.OWOBOOK_MEMORY = "1";
process.env.DEMO_COOKIE_SECRET = "test-secret";
let cookieValue: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (cookieValue ? { value: cookieValue } : undefined), getAll: () => [] }),
}));

const { POST: confirm } = await import("@/app/api/entries/confirm/route");
const { POST: startDemo } = await import("@/app/api/demo/route");
const { GET: getDebtors } = await import("@/app/api/debtors/route");
const { GET: getSummary } = await import("@/app/api/summary/route");
const { getRepo } = await import("@/lib/repo");
const { demoCookie, verifyDemoCookie } = await import("@/lib/session");

const SHOP_A = "11111111-1111-4111-8111-111111111111";
const SHOP_B = "22222222-2222-4222-8222-222222222222";
const callConfirm = (proposalId: string) =>
  confirm(new Request("http://x/api/entries/confirm", { method: "POST", body: JSON.stringify({ proposalId }) }));

describe("demo cookie", () => {
  it("rejects a forged shop id", () => {
    const real = demoCookie(SHOP_A);
    expect(verifyDemoCookie(real)).toBe(SHOP_A);
    expect(verifyDemoCookie(`${SHOP_B}.${real.split(".")[1]}`)).toBeNull();
    expect(verifyDemoCookie(undefined)).toBeNull();
  });
});

describe("POST /api/entries/confirm", () => {
  it("writes once on double tap and refuses another shop", async () => {
    const repo = getRepo();
    const p = await repo.createProposal(SHOP_A, "x", [{ type: "sale", item: "Rice", quantity: 1, unit: "bag",
      amountKobo: 1_500_000, customerName: null, customerId: null, isNewCustomer: false, dueDate: null, note: null }]);
    cookieValue = demoCookie(SHOP_A);
    const a = await (await callConfirm(p.id)).json();
    const b = await (await callConfirm(p.id)).json();
    expect(b.entries.map((e: { id: string }) => e.id)).toEqual(a.entries.map((e: { id: string }) => e.id));
    expect(await repo.listEntries(SHOP_A)).toHaveLength(1);
    cookieValue = demoCookie(SHOP_B);
    expect((await callConfirm(p.id)).status).toBe(404);
  });
  it("401 without a shop, 400 on a bad body", async () => {
    cookieValue = undefined;
    expect((await callConfirm("x")).status).toBe(401);
    cookieValue = demoCookie(SHOP_A);
    expect((await callConfirm("not-a-uuid")).status).toBe(400);
  });
});

describe("POST /api/demo", () => {
  it("creates a seeded shop and sets a signed cookie", async () => {
    const res = await startDemo();
    const { shopId } = await res.json();
    expect(verifyDemoCookie(res.headers.get("set-cookie")!.match(/owo_demo=([^;]+)/)![1])).toBe(shopId);
    cookieValue = demoCookie(shopId);
    const { debtors } = await (await getDebtors()).json();
    expect(debtors.length).toBe(3);
  });
});

describe("GET /api/summary", () => {
  it("returns the lines each total is added from", async () => {
    const { shopId } = await (await startDemo()).json();
    cookieValue = demoCookie(shopId);
    const body = await (await getSummary(new Request("http://x/api/summary?period=this_week"))).json();
    const sum = (kinds: string[]) => body.lines.filter((l: { type: string }) => kinds.includes(l.type)).reduce((a: number, l: { amountKobo: number }) => a + l.amountKobo, 0);
    expect(sum(["sale"])).toBe(body.summary.salesKobo);
    expect(sum(["purchase", "expense"])).toBe(body.summary.purchasesKobo + body.summary.expensesKobo);
    expect(body.lines[0]).toHaveProperty("customerName");
  });
});
