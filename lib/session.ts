import { cache } from "react";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getRepo } from "./repo";

export const DEMO_COOKIE = "owo_demo";

function sign(v: string): string {
  const secret = process.env.DEMO_COOKIE_SECRET;
  if (!secret) throw new Error("DEMO_COOKIE_SECRET is not set");
  return createHmac("sha256", secret).update(v).digest("base64url");
}

export function demoCookie(shopId: string): string {
  return `${shopId}.${sign(shopId)}`;
}

export function verifyDemoCookie(v: string | undefined): string | null {
  if (!v) return null;
  const [id, sig] = v.split(".");
  if (!id || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export interface ShopSession { shopId: string; isDemo: boolean }

async function loadShop(): Promise<ShopSession | null> {
  const jar = await cookies();
  const demo = verifyDemoCookie(jar.get(DEMO_COOKIE)?.value);
  if (demo) return { shopId: demo, isDemo: true };
  if (process.env.OWOBOOK_MEMORY === "1" || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => jar.getAll(), setAll: () => {} },
  });
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const repo = getRepo();
  const shopId = (await repo.shopForOwner(data.user.id)) ?? (await repo.createShop({ ownerId: data.user.id, isDemo: false, name: "My shop" }));
  return { shopId, isDemo: false };
}

/** One lookup per request, so two server components never race to create the same shop. */
export const getShop = cache(loadShop);
