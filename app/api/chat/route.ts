import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getShop } from "@/lib/session";
import { getRepo } from "@/lib/repo";
import { runAgent, type ModelClient } from "@/lib/agent/run";
import { allow } from "@/lib/ratelimit";

const Body = z.object({ text: z.string().trim().min(1).max(500), standalone: z.boolean().optional() });
export const DEMO_MESSAGE_LIMIT = 30;

let client: ModelClient | null = null;
async function model(): Promise<ModelClient> {
  if (client) return client;
  if (process.env.OWOBOOK_FAKE_MODEL === "1") {
    client = (await import("@/lib/agent/fake")).fakeClient;
  } else {
    const anthropic = new Anthropic({ timeout: 20_000, maxRetries: 0 });
    client = { create: (p) => anthropic.messages.create(p) };
  }
  return client;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(ip)) return NextResponse.json({ error: "limit" }, { status: 429 });
  const shop = await getShop();
  if (!shop) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const repo = getRepo();
  const count = await repo.bumpMessageCount(shop.shopId);
  if (count === null) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (shop.isDemo && count > DEMO_MESSAGE_LIMIT) return NextResponse.json({ error: "limit" }, { status: 429 });
  try {
    const result = await runAgent({ repo, shopId: shop.shopId, text: body.data.text, now: new Date(), client: await model(), standalone: body.data.standalone });
    return NextResponse.json(result);
  } catch (e) {
    console.error("chat failed", e);
    return NextResponse.json({ error: "slow" }, { status: 504 });
  }
}
