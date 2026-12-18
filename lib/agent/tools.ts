import type Anthropic from "@anthropic-ai/sdk";
import { toolJsonSchemas, parseProposeInput, QueryInputZ, ReminderInputZ } from "./schemas";
import type { LedgerRepo } from "../repo/types";
import type { ProposedEntry, Proposal, Debtor } from "../types";
import { toKobo, formatNaira } from "../money";
import { resolvePeriod, lagosDateKey } from "../period";
import { summarize, debtors } from "../ledger";
import { normalizeName } from "../names";

const schema = (s: Record<string, unknown>) => s as Anthropic.Tool.InputSchema;

export const tools: Anthropic.Tool[] = [
  { name: "propose_entries", description: "Propose ledger entries from what the trader said. Does NOT save; the trader confirms.", input_schema: schema(toolJsonSchemas.propose_entries) },
  { name: "query_ledger", description: "Totals for a period: sales, purchases, expenses, estimated profit, money owed, top items. Optionally for one customer.", input_schema: schema(toolJsonSchemas.query_ledger) },
  { name: "list_debtors", description: "Customers who owe money now, overdue first.", input_schema: schema(toolJsonSchemas.list_debtors) },
  { name: "draft_reminder", description: "Facts for a polite WhatsApp reminder to one customer who owes.", input_schema: schema(toolJsonSchemas.draft_reminder) },
];

export interface ReminderFacts { customerName: string; phone: string | null; owedKobo: number; dueDate: string | null }

export type ToolOutcome =
  | { kind: "ok"; content: string; proposal?: Proposal; debtors?: Debtor[]; reminderFacts?: ReminderFacts }
  | { kind: "error"; content: string; validation: boolean };

interface Ctx { repo: LedgerRepo; shopId: string; now: Date; rawText: string }

async function findCustomer(ctx: Ctx, name: string) {
  const exact = await ctx.repo.findCustomerByName(ctx.shopId, name);
  if (exact) return exact;
  // "Tunde" → "Brother Tunde": a unique customer whose name contains the given words
  const key = normalizeName(name);
  const matches = (await ctx.repo.listCustomers(ctx.shopId)).filter((c) => normalizeName(c.name).split(" ").includes(key));
  return matches.length === 1 ? matches[0] : null;
}

export async function handleTool(name: string, input: unknown, ctx: Ctx): Promise<ToolOutcome> {
  const { repo, shopId, now } = ctx;
  if (name === "propose_entries") {
    const parsed = parseProposeInput(input);
    if (!parsed.ok) return { kind: "error", content: `Invalid entries: ${parsed.error}. Fix and call again.`, validation: true };
    const list: ProposedEntry[] = [];
    for (const x of parsed.entries) {
      const existing = x.customer_name ? await findCustomer(ctx, x.customer_name) : null;
      list.push({
        type: x.type, item: x.item ?? null, quantity: x.quantity ?? null, unit: x.unit ?? null,
        amountKobo: toKobo(x.amount_naira), customerName: existing?.name ?? x.customer_name?.trim() ?? null,
        customerId: existing?.id ?? null, isNewCustomer: !!x.customer_name && !existing,
        dueDate: x.due_date ?? null, note: x.note ?? null,
      });
    }
    const proposal = await repo.createProposal(shopId, ctx.rawText, list);
    const lines = list.map((e) => `${e.type} ${formatNaira(e.amountKobo)}${e.customerName ? ` (${e.customerName})` : ""}`).join("; ");
    return { kind: "ok", content: `Proposal shown to the trader, NOT saved yet: ${lines}. Tell them to check it and press Confirm.`, proposal };
  }
  if (name === "query_ledger") {
    const q = QueryInputZ.safeParse(input);
    if (!q.success) return { kind: "error", content: "Invalid query", validation: false };
    const range = resolvePeriod(q.data.period, now);
    let all = await repo.listEntries(shopId);
    if (q.data.customer_name) {
      const c = await findCustomer(ctx, q.data.customer_name);
      if (!c) return { kind: "ok", content: `No customer called ${q.data.customer_name} in the book.` };
      all = all.filter((e) => e.customerId === c.id);
    }
    const inRange = all.filter((e) => { const t = new Date(e.createdAt); return t >= range.from && t < range.to; });
    const s = summarize(inRange, range, all);
    return { kind: "ok", content: JSON.stringify({
      period: q.data.period, customer: q.data.customer_name ?? null, entries: s.entryCount,
      sales: formatNaira(s.salesKobo), purchases: formatNaira(s.purchasesKobo), expenses: formatNaira(s.expensesKobo),
      estimated_profit: formatNaira(s.profitKobo), owed_to_you: formatNaira(s.owedKobo),
      top_items: s.topItems.map((t) => `${t.item} ${t.quantity}${t.unit ? " " + t.unit : ""} = ${formatNaira(t.salesKobo)}`),
    }) };
  }
  if (name === "list_debtors") {
    const list = debtors(await repo.listEntries(shopId), await repo.listCustomers(shopId), lagosDateKey(now));
    return { kind: "ok", debtors: list, content: list.length === 0 ? "Nobody owes money now." :
      JSON.stringify(list.map((d) => ({ name: d.name, owes: formatNaira(d.owedKobo), due: d.earliestDue, overdue_days: d.overdueDays }))) };
  }
  if (name === "draft_reminder") {
    const q = ReminderInputZ.safeParse(input);
    if (!q.success) return { kind: "error", content: "Invalid reminder request", validation: false };
    const c = await findCustomer(ctx, q.data.customer_name);
    const list = debtors(await repo.listEntries(shopId), await repo.listCustomers(shopId), lagosDateKey(now));
    const d = c ? list.find((x) => x.customerId === c.id) : undefined;
    if (!d) return { kind: "ok", content: `${q.data.customer_name} does not owe anything now. Tell the trader; do not write a reminder.` };
    return {
      kind: "ok",
      content: JSON.stringify({ name: d.name, owes: formatNaira(d.owedKobo), due: d.earliestDue, overdue_days: d.overdueDays }),
      reminderFacts: { customerName: d.name, phone: d.phone, owedKobo: d.owedKobo, dueDate: d.earliestDue },
    };
  }
  return { kind: "error", content: `Unknown tool ${name}`, validation: false };
}
