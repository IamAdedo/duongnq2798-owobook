export type EntryType = "sale" | "purchase" | "expense" | "credit_given" | "payment_received";

export interface Customer { id: string; shopId: string; name: string; phone: string | null }

export interface Entry {
  id: string; shopId: string; type: EntryType; item: string | null; quantity: number | null;
  unit: string | null; amountKobo: number; customerId: string | null; dueDate: string | null;
  rawText: string | null; proposalId: string; createdAt: string;
}

export interface ProposedEntry {
  type: EntryType; item: string | null; quantity: number | null; unit: string | null;
  amountKobo: number; customerName: string | null; customerId: string | null; isNewCustomer: boolean;
  dueDate: string | null; note: string | null;
}

export interface Proposal {
  id: string; shopId: string; entries: ProposedEntry[]; rawText: string;
  status: "pending" | "confirmed" | "discarded"; createdAt: string;
}

export interface Debtor {
  customerId: string; name: string; phone: string | null; owedKobo: number; creditKobo: number;
  earliestDue: string | null; overdueDays: number;
}

export interface Summary {
  salesKobo: number; purchasesKobo: number; expensesKobo: number; profitKobo: number; owedKobo: number;
  entryCount: number; topItems: { item: string; quantity: number; unit: string | null; salesKobo: number }[];
}
