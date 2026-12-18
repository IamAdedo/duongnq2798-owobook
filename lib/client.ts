import type { AgentResult } from "./agent/run";
import type { Debtor, Entry, Summary, EntryType } from "./types";

export type { AgentResult, Debtor, Entry, Summary, EntryType };
export type ApiError = "slow" | "limit" | "unauthorized" | "not_found" | "bad_request" | "network";

export interface SummaryLine {
  id: string; type: EntryType; item: string | null; quantity: number | null; unit: string | null;
  amountKobo: number; customerName: string | null; createdAt: string;
}

async function call<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; error: ApiError }> {
  try {
    const res = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: (body.error as ApiError) ?? "slow" };
    return { ok: true, data: body as T };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const api = {
  startDemo: () => call<{ shopId: string }>("/api/demo", { method: "POST" }),
  chat: (text: string, standalone = false) => call<AgentResult>("/api/chat", { method: "POST", body: JSON.stringify({ text, standalone }) }),
  confirm: (proposalId: string) => call<{ entries: Entry[] }>("/api/entries/confirm", { method: "POST", body: JSON.stringify({ proposalId }) }),
  debtors: () => call<{ debtors: Debtor[]; isDemo: boolean }>("/api/debtors"),
  summary: (period: "today" | "this_week") =>
    call<{ period: string; isDemo: boolean; summary: Summary; lines: SummaryLine[] }>(`/api/summary?period=${period}`),
};

export const TYPE_LABEL: Record<EntryType, string> = {
  sale: "Sale", purchase: "Bought stock", expense: "Spent", credit_given: "Owes you", payment_received: "Paid back",
};

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]!.toUpperCase()).join("");
}

export function dueLabel(due: string | null, overdueDays: number): { text: string; late: boolean } {
  if (overdueDays > 0) return { text: `${overdueDays} day${overdueDays === 1 ? "" : "s"} late`, late: true };
  if (!due) return { text: "No date", late: false };
  const d = new Date(due + "T12:00:00Z");
  return { text: `Due ${d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}`, late: false };
}
