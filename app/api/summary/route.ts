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
  const all = await getRepo().listEntries(shop.shopId);
  const inRange = all.filter((e) => { const t = new Date(e.createdAt); return t >= range.from && t < range.to; });
  return NextResponse.json({ period, isDemo: shop.isDemo, summary: summarize(inRange, range, all) });
}
