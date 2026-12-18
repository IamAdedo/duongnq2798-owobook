import { z } from "zod";

export const EntryTypeZ = z.enum(["sale", "purchase", "expense", "credit_given", "payment_received"]);

export const ProposeEntryZ = z.object({
  type: EntryTypeZ,
  item: z.string().min(1).max(60).optional(),
  quantity: z.number().positive().max(1_000_000).optional(),
  unit: z.string().min(1).max(20).optional(),
  amount_naira: z.number().positive().max(1_000_000_000),
  customer_name: z.string().min(1).max(60).optional(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "due_date must be YYYY-MM-DD").optional(),
  note: z.string().max(140).optional(),
}).superRefine((v, ctx) => {
  if ((v.type === "credit_given" || v.type === "payment_received") && !v.customer_name) {
    ctx.addIssue({ code: "custom", path: ["customer_name"], message: "customer_name is required for credit_given and payment_received" });
  }
});

export const ProposeInputZ = z.object({ entries: z.array(ProposeEntryZ).min(1).max(10) });
export type ProposeEntryInput = z.infer<typeof ProposeEntryZ>;

export function parseProposeInput(raw: unknown):
  { ok: true; entries: ProposeEntryInput[] } | { ok: false; error: string } {
  const r = ProposeInputZ.safeParse(raw);
  if (r.success) return { ok: true, entries: r.data.entries };
  return { ok: false, error: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
}

export const QueryInputZ = z.object({
  period: z.enum(["today", "yesterday", "this_week", "last_7_days", "this_month"]),
  customer_name: z.string().max(60).optional(),
});

export const ReminderInputZ = z.object({ customer_name: z.string().min(1).max(60) });

const js = (s: z.ZodType): Record<string, unknown> => {
  const { $schema: _drop, ...rest } = z.toJSONSchema(s) as Record<string, unknown>;
  void _drop;
  return rest;
};

export const toolJsonSchemas = {
  propose_entries: js(ProposeInputZ),
  query_ledger: js(QueryInputZ),
  list_debtors: { type: "object", properties: {} } as Record<string, unknown>,
  draft_reminder: js(ReminderInputZ),
};
