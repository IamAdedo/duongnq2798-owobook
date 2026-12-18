import type Anthropic from "@anthropic-ai/sdk";
import { tools, handleTool, type ReminderFacts } from "./tools";
import { systemPrompt } from "./prompt";
import { lagosDateKey } from "../period";
import type { LedgerRepo } from "../repo/types";
import type { Proposal, Debtor } from "../types";

export const MODEL = "claude-sonnet-5-5";
const MAX_CALLS = 5;
export const GIVE_UP = "I no fit write am well. Abeg talk am again small small: wetin you sell, how much, and who?";

export interface ModelClient { create(params: Anthropic.MessageCreateParamsNonStreaming): Promise<Anthropic.Message> }

export interface AgentResult {
  reply: string;
  proposal: Proposal | null;
  debtors: Debtor[] | null;
  reminder: (ReminderFacts & { text: string; waUrl: string }) | null;
}

export function waLink(phone: string | null, text: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** `standalone`: a one-off request (the Owed screen's Remind) that neither reads nor joins the chat history. */
export async function runAgent(o: { repo: LedgerRepo; shopId: string; text: string; now: Date; client: ModelClient; standalone?: boolean }): Promise<AgentResult> {
  const customers = await o.repo.listCustomers(o.shopId);
  const history = o.standalone ? [] : await o.repo.listMessages(o.shopId, 20);
  const messages: Anthropic.MessageParam[] = [
    ...history.map((m) => ({ role: m.role, content: m.content }) as Anthropic.MessageParam),
    { role: "user", content: o.text },
  ];
  const todayKey = lagosDateKey(o.now);
  const weekday = WEEKDAYS[new Date(todayKey + "T00:00:00Z").getUTCDay()];
  const system = systemPrompt(todayKey, weekday, customers.map((c) => c.name));
  const result: AgentResult = { reply: "", proposal: null, debtors: null, reminder: null };
  let validationFailures = 0;
  let reminderFacts: ReminderFacts | null = null;

  for (let i = 0; i < MAX_CALLS; i++) {
    const res = await o.client.create({ model: MODEL, max_tokens: 1024, system, tools, messages });
    messages.push({ role: "assistant", content: res.content });
    const uses = res.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    if (uses.length === 0) {
      result.reply = res.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("\n").trim();
      break;
    }
    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const u of uses) {
      const out = await handleTool(u.name, u.input, { repo: o.repo, shopId: o.shopId, now: o.now, rawText: o.text });
      if (out.kind === "error" && out.validation && ++validationFailures >= 2) {
        result.reply = GIVE_UP;
        return finish(o, result);
      }
      if (out.kind === "ok") {
        if (out.proposal) result.proposal = out.proposal;
        if (out.debtors) result.debtors = out.debtors;
        if (out.reminderFacts) reminderFacts = out.reminderFacts;
      }
      toolResults.push({ type: "tool_result", tool_use_id: u.id, content: out.content, is_error: out.kind === "error" });
    }
    messages.push({ role: "user", content: toolResults });
  }
  if (!result.reply) result.reply = GIVE_UP;
  if (reminderFacts) result.reminder = { ...reminderFacts, text: result.reply, waUrl: waLink(reminderFacts.phone, result.reply) };
  return finish(o, result);
}

async function finish(o: { repo: LedgerRepo; shopId: string; text: string; standalone?: boolean }, r: AgentResult): Promise<AgentResult> {
  if (o.standalone) return r;
  await o.repo.appendMessage(o.shopId, { role: "user", content: o.text });
  await o.repo.appendMessage(o.shopId, { role: "assistant", content: r.reply });
  return r;
}
