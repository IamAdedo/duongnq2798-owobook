import { NextResponse } from "next/server";
import { getShop } from "@/lib/session";
import { getRepo } from "@/lib/repo";
import { debtors } from "@/lib/ledger";
import { lagosDateKey } from "@/lib/period";

export async function GET() {
  const shop = await getShop();
  if (!shop) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const repo = getRepo();
  const list = debtors(await repo.listEntries(shop.shopId), await repo.listCustomers(shop.shopId), lagosDateKey(new Date()));
  return NextResponse.json({ debtors: list, isDemo: shop.isDemo });
}
