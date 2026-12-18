import { randomUUID } from "node:crypto";
import type { Customer, Entry, Proposal, ProposedEntry } from "../types";
import { normalizeName } from "../names";
import { ProposalNotFound, type AppRepo, type ChatMessage, type NewEntry } from "./types";

export function createMemoryRepo(now: () => Date = () => new Date()): AppRepo {
  const entries: Entry[] = [];
  const customers: Customer[] = [];
  const proposals = new Map<string, Proposal>();
  const messages = new Map<string, ChatMessage[]>();
  const counts = new Map<string, number>();
  const shops = new Set<string>();
  const ownerShops = new Map<string, string>();
  const iso = () => now().toISOString();

  const repo: AppRepo = {
    async listEntries(shopId) { return entries.filter((e) => e.shopId === shopId); },
    async listCustomers(shopId) { return customers.filter((c) => c.shopId === shopId); },
    async findCustomerByName(shopId, name) {
      const n = normalizeName(name);
      return customers.find((c) => c.shopId === shopId && normalizeName(c.name) === n) ?? null;
    },
    async findOrCreateCustomer(shopId, name) {
      const found = await repo.findCustomerByName(shopId, name);
      if (found) return found;
      const c: Customer = { id: randomUUID(), shopId, name: name.trim().replace(/\s+/g, " "), phone: null };
      customers.push(c);
      return c;
    },
    async createProposal(shopId, rawText, list: ProposedEntry[]) {
      const p: Proposal = { id: randomUUID(), shopId, entries: list, rawText, status: "pending", createdAt: iso() };
      proposals.set(p.id, p);
      return p;
    },
    async getProposal(shopId, id) {
      const p = proposals.get(id);
      return p && p.shopId === shopId ? p : null;
    },
    async confirmProposal(shopId, id) {
      const p = await repo.getProposal(shopId, id);
      if (!p || p.status === "discarded") throw new ProposalNotFound();
      if (p.status === "confirmed") return entries.filter((e) => e.proposalId === id);
      const written: Entry[] = [];
      for (const x of p.entries) {
        const customerId = x.customerName ? (await repo.findOrCreateCustomer(shopId, x.customerName)).id : null;
        const e: Entry = {
          id: randomUUID(), shopId, type: x.type, item: x.item, quantity: x.quantity, unit: x.unit,
          amountKobo: x.amountKobo, customerId, dueDate: x.dueDate, rawText: p.rawText, proposalId: id, createdAt: iso(),
        };
        entries.push(e);
        written.push(e);
      }
      p.status = "confirmed";
      return written;
    },
    async appendMessage(shopId, m) {
      const list = messages.get(shopId) ?? [];
      list.push({ ...m, createdAt: iso() });
      messages.set(shopId, list);
    },
    async listMessages(shopId, limit) { return (messages.get(shopId) ?? []).slice(-limit); },
    async bumpMessageCount(shopId) {
      if (!shops.has(shopId)) return null;
      const n = (counts.get(shopId) ?? 0) + 1;
      counts.set(shopId, n);
      return n;
    },
    async insertEntries(shopId, list: NewEntry[], createdAt) {
      for (const x of list) entries.push({ ...x, id: randomUUID(), shopId, proposalId: randomUUID(), createdAt: createdAt ?? iso() });
    },
    async createShop(o) {
      const id = randomUUID();
      shops.add(id);
      if (o.ownerId) ownerShops.set(o.ownerId, id);
      return id;
    },
    async shopForOwner(ownerId) { return ownerShops.get(ownerId) ?? null; },
    async purgeExpiredDemos() {},
  };
  return repo;
}
