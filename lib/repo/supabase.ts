import { createClient } from "@supabase/supabase-js";
import type { Customer, Entry, EntryType, Proposal, ProposedEntry } from "../types";
import { normalizeName } from "../names";
import { ProposalNotFound, type AppRepo, type ChatMessage, type NewEntry } from "./types";

interface EntryRow {
  id: string; shop_id: string; type: EntryType; item: string | null; quantity: string | number | null; unit: string | null;
  amount_kobo: string | number; customer_id: string | null; due_date: string | null; raw_text: string | null;
  proposal_id: string; created_at: string;
}
interface CustomerRow { id: string; shop_id: string; name: string; phone: string | null }
interface ProposalRow { id: string; shop_id: string; raw_text: string; payload: ProposedEntry[]; status: Proposal["status"]; created_at: string }

const toEntry = (r: EntryRow): Entry => ({
  id: r.id, shopId: r.shop_id, type: r.type, item: r.item, quantity: r.quantity === null ? null : Number(r.quantity),
  unit: r.unit, amountKobo: Number(r.amount_kobo), customerId: r.customer_id, dueDate: r.due_date, rawText: r.raw_text,
  proposalId: r.proposal_id, createdAt: r.created_at,
});
const toCustomer = (r: CustomerRow): Customer => ({ id: r.id, shopId: r.shop_id, name: r.name, phone: r.phone });

function must<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

export function createSupabaseRepo(): AppRepo {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const repo: AppRepo = {
    async listEntries(shopId) {
      return must<EntryRow[]>(await db.from("entries").select("*").eq("shop_id", shopId).order("created_at")).map(toEntry);
    },
    async listCustomers(shopId) {
      return must<CustomerRow[]>(await db.from("customers").select("*").eq("shop_id", shopId)).map(toCustomer);
    },
    async findCustomerByName(shopId, name) {
      const r = must<CustomerRow | null>(await db.from("customers").select("*").eq("shop_id", shopId).eq("name_key", normalizeName(name)).maybeSingle());
      return r ? toCustomer(r) : null;
    },
    async findOrCreateCustomer(shopId, name) {
      const found = await repo.findCustomerByName(shopId, name);
      if (found) return found;
      const clean = name.trim().replace(/\s+/g, " ");
      return toCustomer(must<CustomerRow>(await db.from("customers")
        .upsert({ shop_id: shopId, name: clean, name_key: normalizeName(clean) }, { onConflict: "shop_id,name_key" })
        .select().single()));
    },
    async createProposal(shopId, rawText, entries) {
      const payload = entries.map((e) => ({ ...e, customerKey: e.customerName ? normalizeName(e.customerName) : null }));
      const r = must<ProposalRow>(await db.from("proposals").insert({ shop_id: shopId, raw_text: rawText, payload }).select().single());
      return { id: r.id, shopId, entries, rawText, status: "pending", createdAt: r.created_at };
    },
    async getProposal(shopId, id) {
      const r = must<ProposalRow | null>(await db.from("proposals").select("*").eq("shop_id", shopId).eq("id", id).maybeSingle());
      return r ? { id: r.id, shopId, entries: r.payload, rawText: r.raw_text, status: r.status, createdAt: r.created_at } : null;
    },
    async confirmProposal(shopId, proposalId) {
      const r = await db.rpc("confirm_proposal", { p_shop: shopId, p_proposal: proposalId });
      if (r.error) {
        if (r.error.message.includes("ProposalNotFound")) throw new ProposalNotFound();
        throw new Error(r.error.message);
      }
      return (r.data as EntryRow[]).map(toEntry);
    },
    async appendMessage(shopId, m: Omit<ChatMessage, "createdAt">) {
      must(await db.from("chat_messages").insert({ shop_id: shopId, role: m.role, content: m.content }));
    },
    async listMessages(shopId, limit) {
      const rows = must<{ role: ChatMessage["role"]; content: string; created_at: string }[]>(
        await db.from("chat_messages").select("role, content, created_at").eq("shop_id", shopId).order("id", { ascending: false }).limit(limit));
      return rows.reverse().map((r) => ({ role: r.role, content: r.content, createdAt: r.created_at }));
    },
    async bumpMessageCount(shopId) {
      // One atomic UPDATE … RETURNING, so parallel requests cannot slip past the demo cap.
      const { data, error } = await db.rpc("bump_message_count", { p_shop: shopId });
      if (error) throw error;
      return (data as number | null) ?? null;
    },
    async insertEntries(shopId, list: NewEntry[], createdAt) {
      must(await db.from("entries").insert(list.map((x) => ({
        shop_id: shopId, type: x.type, item: x.item, quantity: x.quantity, unit: x.unit, amount_kobo: x.amountKobo,
        customer_id: x.customerId, due_date: x.dueDate, raw_text: x.rawText, proposal_id: crypto.randomUUID(),
        ...(createdAt ? { created_at: createdAt } : {}),
      }))));
    },
    async createShop(o) {
      const r = must<{ id: string }>(await db.from("shops").insert({
        owner_id: o.ownerId, is_demo: o.isDemo, name: o.name,
        expires_at: o.isDemo ? new Date(Date.now() + 86_400_000).toISOString() : null,
      }).select("id").single());
      return r.id;
    },
    async shopForOwner(ownerId) {
      const r = must<{ id: string } | null>(await db.from("shops").select("id").eq("owner_id", ownerId).maybeSingle());
      return r?.id ?? null;
    },
    async purgeExpiredDemos() {
      must(await db.from("shops").delete().eq("is_demo", true).lt("expires_at", new Date().toISOString()));
    },
  };
  return repo;
}
