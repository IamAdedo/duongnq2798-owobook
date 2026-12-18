import { describe, it, expect } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import { runAgent, waLink } from "@/lib/agent/run";
import { createMemoryRepo } from "@/lib/repo/memory";

const msg = (content: unknown[], stop: string = "end_turn") =>
  ({ id: "m", type: "message", role: "assistant", model: "x", content, stop_reason: stop, stop_sequence: null,
     usage: { input_tokens: 1, output_tokens: 1 } }) as unknown as Anthropic.Message;
const toolUse = (name: string, input: unknown, id = "t1") => ({ type: "tool_use", id, name, input });
const text = (t: string) => ({ type: "text", text: t, citations: null });
const scripted = (replies: Anthropic.Message[]) => {
  const calls: Anthropic.MessageCreateParamsNonStreaming[] = [];
  return { calls, client: { async create(p: Anthropic.MessageCreateParamsNonStreaming) { calls.push(structuredClone(p)); return replies.shift()!; } } };
};
const now = new Date("2026-12-18T10:00:00Z");

describe("runAgent", () => {
  it("standalone runs (the Owed screen's Remind) neither read nor write the chat history", async () => {
    const repo = createMemoryRepo(() => now);
    await repo.appendMessage("s1", { role: "user", content: "earlier line" });
    await repo.appendMessage("s1", { role: "assistant", content: "earlier reply" });
    const { calls, client } = scripted([msg([text("Good day Tunde. From your shop.")])]);
    await runAgent({ repo, shopId: "s1", text: "Remind Brother Tunde", now, client, standalone: true });
    expect(calls[0]!.messages).toHaveLength(1);
    expect(await repo.listMessages("s1", 20)).toHaveLength(2);
  });

  it("turns a propose_entries call into a stored pending proposal, nothing written", async () => {
    const repo = createMemoryRepo(() => now);
    const { client } = scripted([
      msg([toolUse("propose_entries", { entries: [
        { type: "sale", item: "rice", quantity: 3, unit: "bag", amount_naira: 45000, customer_name: "Mama Ngozi" },
        { type: "credit_given", amount_naira: 25000, customer_name: "Mama Ngozi", due_date: "2026-12-25" },
      ] })], "tool_use"),
      msg([text("Check am well, then press Confirm.")]),
    ]);
    const r = await runAgent({ repo, shopId: "s", text: "I sell 3 bag rice 45k give Mama Ngozi...", now, client });
    expect(r.proposal?.entries.map((e) => [e.type, e.amountKobo])).toEqual([["sale", 4_500_000], ["credit_given", 2_500_000]]);
    expect(r.proposal?.entries[0].isNewCustomer).toBe(true);
    expect(r.reply).toBe("Check am well, then press Confirm.");
    expect(await repo.listEntries("s")).toHaveLength(0);
  });

  it("matches an existing customer regardless of spelling", async () => {
    const repo = createMemoryRepo(() => now);
    await repo.findOrCreateCustomer("s", "Mama Ngozi");
    const { client } = scripted([
      msg([toolUse("propose_entries", { entries: [{ type: "payment_received", amount_naira: 5000, customer_name: "mama ngozi" }] })], "tool_use"),
      msg([text("ok")]),
    ]);
    const r = await runAgent({ repo, shopId: "s", text: "mama ngozi pay 5k", now, client });
    expect(r.proposal?.entries[0]).toMatchObject({ customerName: "Mama Ngozi", isNewCustomer: false });
  });

  it("repairs once, then gives up politely", async () => {
    const repo = createMemoryRepo(() => now);
    const bad = { entries: [{ type: "credit_given", amount_naira: 100 }] };
    const { client, calls } = scripted([
      msg([toolUse("propose_entries", bad, "a")], "tool_use"),
      msg([toolUse("propose_entries", bad, "b")], "tool_use"),
    ]);
    const r = await runAgent({ repo, shopId: "s", text: "credit 100", now, client });
    expect(calls).toHaveLength(2);
    expect(JSON.stringify(calls[1].messages.at(-1))).toContain("customer_name");
    expect(r.proposal).toBeNull();
    expect(r.reply).toContain("talk am again");
  });

  it("answers questions from query_ledger numbers", async () => {
    const repo = createMemoryRepo(() => now);
    await repo.insertEntries("s", [{ type: "sale", item: "Rice", quantity: 1, unit: "bag", amountKobo: 1_500_000, customerId: null, dueDate: null, rawText: null }], now.toISOString());
    const { client, calls } = scripted([
      msg([toolUse("query_ledger", { period: "today" })], "tool_use"),
      msg([text("Today you sell ₦15,000.")]),
    ]);
    const r = await runAgent({ repo, shopId: "s", text: "How much I make today?", now, client });
    expect(JSON.stringify(calls[1].messages.at(-1))).toContain("₦15,000");
    expect(r.reply).toBe("Today you sell ₦15,000.");
  });

  it("captures a drafted reminder with a WhatsApp link", async () => {
    const repo = createMemoryRepo(() => now);
    const c = await repo.findOrCreateCustomer("s", "Brother Tunde");
    await repo.insertEntries("s", [{ type: "credit_given", item: null, quantity: null, unit: null, amountKobo: 1_200_000, customerId: c.id, dueDate: "2026-12-15", rawText: null }]);
    const { client } = scripted([
      msg([toolUse("draft_reminder", { customer_name: "brother tunde" })], "tool_use"),
      msg([text("Good evening Brother Tunde, abeg remember the ₦12,000.")]),
    ]);
    const r = await runAgent({ repo, shopId: "s", text: "Remind Tunde", now, client });
    expect(r.reminder).toMatchObject({ customerName: "Brother Tunde", owedKobo: 1_200_000 });
    expect(r.reminder?.waUrl).toContain("Brother%20Tunde");
  });

  it("remembers the conversation", async () => {
    const repo = createMemoryRepo(() => now);
    const first = scripted([msg([text("Hello!")])]);
    await runAgent({ repo, shopId: "s", text: "hi", now, client: first.client });
    const second = scripted([msg([text("Again")])]);
    await runAgent({ repo, shopId: "s", text: "again", now, client: second.client });
    expect(second.calls[0].messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  it("builds a wa.me link", () => {
    expect(waLink("+234 803 000 0000", "Hello Mama")).toBe("https://wa.me/2348030000000?text=Hello%20Mama");
    expect(waLink(null, "Hi")).toBe("https://wa.me/?text=Hi");
  });
});
