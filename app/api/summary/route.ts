import { NextResponse } from "next/server";
import { getShop } from "@/lib/session";
import { getRepo } from "@/lib/repo";
import { summarize } from "@/lib/ledger";
import { resolvePeriod } from "@/lib/period";

export async function GET(req: Request) {
  const shop = await getShop();
  if (!shop) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const period = new URL(req.url).searchParams.get("period") === "this_week" ? "this_week" : "today";
  const range = resolvePeriod(period, new Date());
  const repo = getRepo();
  const [all, customers] = await Promise.all([repo.listEntries(shop.shopId), repo.listCustomers(shop.shopId)]);
  const names = new Map(customers.map((c) => [c.id, c.name]));
  const inRange = all.filter((e) => { const t = new Date(e.createdAt); return t >= range.from && t < range.to; });
  const lines = inRange
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((e) => ({ id: e.id, type: e.type, item: e.item, quantity: e.quantity, unit: e.unit, amountKobo: e.amountKobo,
      customerName: e.customerId ? names.get(e.customerId) ?? null : null, createdAt: e.createdAt }));
  return NextResponse.json({ period, isDemo: shop.isDemo, summary: summarize(inRange, range, all), lines });
}
