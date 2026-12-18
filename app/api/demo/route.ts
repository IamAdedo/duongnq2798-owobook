import { NextResponse } from "next/server";
import { getRepo } from "@/lib/repo";
import { seedDemoShop } from "@/lib/demo/seed";
import { DEMO_COOKIE, demoCookie } from "@/lib/session";

export async function POST() {
  const repo = getRepo();
  await repo.purgeExpiredDemos();
  const shopId = await repo.createShop({ ownerId: null, isDemo: true, name: "Example shop" });
  await seedDemoShop(repo, shopId, new Date());
  const res = NextResponse.json({ shopId });
  res.cookies.set(DEMO_COOKIE, demoCookie(shopId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 86_400,
  });
  return res;
}
