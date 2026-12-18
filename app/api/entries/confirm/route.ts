import { NextResponse } from "next/server";
import { z } from "zod";
import { getShop } from "@/lib/session";
import { getRepo } from "@/lib/repo";
import { ProposalNotFound } from "@/lib/repo/types";

const Body = z.object({ proposalId: z.uuid() });

export async function POST(req: Request) {
  const shop = await getShop();
  if (!shop) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    return NextResponse.json({ entries: await getRepo().confirmProposal(shop.shopId, body.data.proposalId) });
  } catch (e) {
    if (e instanceof ProposalNotFound) return NextResponse.json({ error: "not_found" }, { status: 404 });
    throw e;
  }
}
