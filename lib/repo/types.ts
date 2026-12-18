import type { Customer, Entry, EntryType, Proposal, ProposedEntry } from "../types";

export interface NewEntry {
  type: EntryType; item: string | null; quantity: number | null; unit: string | null;
  amountKobo: number; customerId: string | null; dueDate: string | null; rawText: string | null;
}

export interface ChatMessage { role: "user" | "assistant"; content: string; createdAt: string }

export interface LedgerRepo {
  listEntries(shopId: string): Promise<Entry[]>;
  listCustomers(shopId: string): Promise<Customer[]>;
  findCustomerByName(shopId: string, name: string): Promise<Customer | null>;
  findOrCreateCustomer(shopId: string, name: string): Promise<Customer>;
  createProposal(shopId: string, rawText: string, entries: ProposedEntry[]): Promise<Proposal>;
  getProposal(shopId: string, id: string): Promise<Proposal | null>;
  /** Idempotent: a confirmed proposal returns its existing entries. */
  confirmProposal(shopId: string, proposalId: string): Promise<Entry[]>;
  appendMessage(shopId: string, m: Omit<ChatMessage, "createdAt">): Promise<void>;
  listMessages(shopId: string, limit: number): Promise<ChatMessage[]>;
  /** Adds one to the shop's message count and returns it; null when the shop no longer exists. */
  bumpMessageCount(shopId: string): Promise<number | null>;
}

/** Repo that can also hold seed data and manage shops (both implementations). */
export interface AppRepo extends LedgerRepo {
  insertEntries(shopId: string, list: NewEntry[], createdAt?: string): Promise<void>;
  createShop(o: { ownerId: string | null; isDemo: boolean; name: string }): Promise<string>;
  shopForOwner(ownerId: string): Promise<string | null>;
  purgeExpiredDemos(): Promise<void>;
}

export class ProposalNotFound extends Error {
  constructor() { super("ProposalNotFound"); }
}
