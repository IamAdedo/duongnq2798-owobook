// Live check of the Supabase repository: seed a demo shop, confirm a proposal twice, count, clean up.
// Run: npx tsx --env-file=.env.local scripts/smoke-supabase.ts
import { createSupabaseRepo } from "../lib/repo/supabase";
import { seedDemoShop } from "../lib/demo/seed";
import { debtors } from "../lib/ledger";
import { lagosDateKey } from "../lib/period";
import { createClient } from "@supabase/supabase-js";

async function main() {
  const repo = createSupabaseRepo();
  const now = new Date();
  const shopId = await repo.createShop({ ownerId: null, isDemo: true, name: "Smoke test shop" });
  await seedDemoShop(repo, shopId, now);
  const d = debtors(await repo.listEntries(shopId), await repo.listCustomers(shopId), lagosDateKey(now));
  console.log("debtors:", d.map((x) => `${x.name} ${x.owedKobo / 100}`).join(", "));
  const ngozi = await repo.findCustomerByName(shopId, "mama ngozi");
  const p = await repo.createProposal(shopId, "smoke", [
    { type: "credit_given", item: null, quantity: null, unit: null, amountKobo: 100_00, customerName: "Mama Ngozi", customerId: ngozi?.id ?? null, isNewCustomer: false, dueDate: null, note: null },
  ]);
  const [a, b] = await Promise.all([repo.confirmProposal(shopId, p.id), repo.confirmProposal(shopId, p.id)]);
  console.log("parallel confirm → same entries:", a.map((x) => x.id).join() === b.map((x) => x.id).join(), a.length);
  console.log("message count:", await repo.bumpMessageCount(shopId), await repo.bumpMessageCount(shopId));
  console.log("missing shop count:", await repo.bumpMessageCount("33333333-3333-4333-8333-333333333333"));
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const leak = await anon.from("entries").select("id").limit(1);
  const rpc = await anon.rpc("confirm_proposal", { p_shop: shopId, p_proposal: p.id });
  console.log("anon read entries rows:", leak.data?.length ?? 0, "| anon rpc error:", Boolean(rpc.error));
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  await admin.from("shops").delete().eq("id", shopId);
  console.log("cleaned up");
}
main().catch((e) => { console.error(e); process.exit(1); });
