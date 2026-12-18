import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { runAgent } from "../lib/agent/run";
import { createMemoryRepo } from "../lib/repo/memory";
import { seedDemoShop } from "../lib/demo/seed";
import { normalizeName } from "../lib/names";
import { toKobo } from "../lib/money";

interface Want { type: string; naira: number; customer?: string }
interface Case { id: string; text: string; expect: { kind: "proposal" | "question" | "answer"; entries?: Want[]; mustInclude?: string[] } }

const cases: Case[] = JSON.parse(readFileSync(new URL("../evals/pidgin.json", import.meta.url), "utf8"));
const anthropic = new Anthropic({ timeout: 30_000 });
const now = new Date("2026-12-18T15:00:00Z");
const only = process.argv[2];
let pass = 0, ran = 0;

for (const c of cases.filter((x) => !only || x.id === only)) {
  ran++;
  const repo = createMemoryRepo(() => now);
  await seedDemoShop(repo, "s", now);
  const before = (await repo.listEntries("s")).length;
  const r = await runAgent({ repo, shopId: "s", text: c.text, now, client: { create: (p) => anthropic.messages.create(p) } });
  let ok = (await repo.listEntries("s")).length === before; // nothing is ever written by the agent
  if (c.expect.kind === "proposal") {
    const got = (r.proposal?.entries ?? []).map((e) => `${e.type}:${e.amountKobo}`).sort();
    const want = (c.expect.entries ?? []).map((e) => `${e.type}:${toKobo(e.naira)}`).sort();
    ok &&= JSON.stringify(got) === JSON.stringify(want);
    for (const w of (c.expect.entries ?? []).filter((e) => e.customer)) {
      ok &&= !!r.proposal?.entries.some((e) => e.type === w.type && !!e.customerName && normalizeName(e.customerName) === normalizeName(w.customer!));
    }
  } else if (c.expect.kind === "question") {
    ok &&= !r.proposal && r.reply.trim().endsWith("?");
  } else {
    ok &&= !r.proposal && (c.expect.mustInclude ?? []).every((s) => r.reply.includes(s));
  }
  if (ok) pass++;
  const shown = r.proposal ? r.proposal.entries.map((e) => `${e.type}:${e.amountKobo / 100}${e.customerName ? "@" + e.customerName : ""}`).join(",") : r.reply;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.id.padEnd(20)} ${shown.replace(/\s+/g, " ").slice(0, 110)}`);
}
const pct = Math.round((pass / ran) * 100);
console.log(`PASS ${pass}/${ran} (${pct}%)`);
process.exit(pct >= 90 ? 0 : 1);
