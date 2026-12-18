import type Anthropic from "@anthropic-ai/sdk";
import type { ModelClient } from "./run";

/** Scripted model for e2e runs (OWOBOOK_FAKE_MODEL=1). Never used in production. */
const msg = (content: unknown[], stop: string) =>
  ({ id: "fake", type: "message", role: "assistant", model: "fake", content, stop_reason: stop, stop_sequence: null,
     usage: { input_tokens: 0, output_tokens: 0 } }) as unknown as Anthropic.Message;
const tool = (name: string, input: unknown) => msg([{ type: "tool_use", id: "fake-tool", name, input }], "tool_use");
const say = (text: string) => msg([{ type: "text", text, citations: null }], "end_turn");

export const fakeClient: ModelClient = {
  async create(p) {
    const last = p.messages.at(-1)!;
    if (Array.isArray(last.content) && last.content.some((b) => b.type === "tool_result")) {
      const first = p.messages.findLast((m) => m.role === "user" && typeof m.content === "string")!.content as string;
      if (first.toLowerCase().startsWith("remind")) {
        const name = first.replace(/^remind\s+/i, "");
        return say(`Good evening ${name}, abeg remember the money wey remain for the shop. Thank you. From your shop.`);
      }
      return say("Check am well, then press Confirm.");
    }
    const text = String(last.content).toLowerCase();
    if (text.startsWith("i sell")) return tool("propose_entries", { entries: [
      { type: "sale", item: "Rice", quantity: 3, unit: "bag", amount_naira: 45000, customer_name: "Mama Ngozi" },
      { type: "credit_given", amount_naira: 25000, customer_name: "Mama Ngozi" },
    ] });
    if (text.startsWith("who dey owe")) return tool("list_debtors", {});
    if (text.startsWith("remind")) return tool("draft_reminder", { customer_name: text.replace(/^remind\s+/, "") });
    return say("Wetin you sell today?");
  },
};
