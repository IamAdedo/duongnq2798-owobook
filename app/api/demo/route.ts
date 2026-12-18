import { NextResponse } from "next/server";
import { getRepo } from "@/lib/repo";
import { allow } from "@/lib/ratelimit";
import { seedDemoShop } from "@/lib/demo/seed";
import { DEMO_COOKIE, demoCookie } from "@/lib/session";

export const DEMO_SHOPS_PER_HOUR = 5;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(`demo:${ip}`, DEMO_SHOPS_PER_HOUR, 3_600_000)) return NextResponse.json({ error: "limit" }, { status: 429 });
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
