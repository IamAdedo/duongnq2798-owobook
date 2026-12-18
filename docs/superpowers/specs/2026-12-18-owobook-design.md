# OwoBook — design spec

Date: 2026-12-18
Event: Zura Hack: Beta Edition (online, Nigeria). Track: **AI and agents**. Solo entry.
Deadline: Sun 20 Dec 2026, 11:59 PM WAT (≈ 05:59 Mon 21 Dec, Vietnam time). Target: done 12 h before.

## 1. Intent

**What the owner said:** build the product with the best realistic chance of winning Zura Hack; solo; Claude API key available; track AI and agents; direction 1 (Pidgin bookkeeping agent for market traders).

**Assumptions (agreed in brainstorming):**
- Users and judges are Nigerian; impact is judged against Nigerian reality.
- The owner records and posts the demo video on X; Claude writes the script.
- One working, polished flow beats many features (judging: Impact, Execution, Design, Pitch at 25% each; special awards include Best design, Most creative idea, People's choice).
- Text chat first; browser speech input is a bonus that may be cut.

**Success criteria:**
- A judge opens the live link on a phone, taps "Try demo shop", and within 30 seconds turns a messy Pidgin sentence into a correct, confirmed ledger entry.
- Every number the agent states comes from the database, never from the model.
- Submission complete (public repo, live link, ≤2 min video on X with #zurahack and @zura_hack, write-up) at least 12 h before the deadline.

## 2. Product

**Name (working):** OwoBook ("owo" = money in Yoruba). Metaphor: the agent is the shop's apprentice — you talk, it writes the book and asks when unsure.

**User:** a Nigerian market trader (rice, oil, provisions) on a mid-range Android phone, slow data, writing a mix of Pidgin and English.

**Channel:** mobile-first web app, installable as a PWA. No WhatsApp Business API (approval too slow).

### Core flows
1. **Log by talking.** Free text (or voice) such as *"I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday"*. The agent proposes entries (sale, purchase, expense, credit given, payment received) and shows a **receipt card** to confirm or edit. Nothing is saved without confirmation.
2. **Ask the book.** *"How much I make today?"*, *"Who dey owe me pass?"*. Answers use real numbers via tools.
3. **Debts and reminders.** Debtor list; "Remind" drafts a polite Pidgin message and opens WhatsApp with it prefilled via `https://wa.me/<number>?text=...` (no API).
4. **Summary.** Today / this week cards: sales, estimated profit, money owed to you, top items.

### Access
- **Try demo shop**: no sign-up; each visit gets its own copy of a seeded one-week shop, deleted after 24 h.
- **Own shop**: Supabase email magic link.

### Out of scope
Bank integration, fake-alert checking, multi-staff shops, detailed inventory, full offline mode.

## 3. Architecture

- **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind**, deployed on **Vercel**.
- **Supabase**: Postgres + Auth (magic link). Row Level Security on every table, scoped by shop owner; demo shops accessed only through server routes.
- **Claude Sonnet 5.5** (`claude-sonnet-5-5`) via `@anthropic-ai/sdk`, server-side only. Key in env `ANTHROPIC_API_KEY`.
- **Speech**: Web Speech API, `lang = "en-NG"`; mic button hidden when unsupported.

### Units
| Unit | Purpose | Depends on |
|---|---|---|
| `lib/money` | Parse/format NGN; integer kobo arithmetic | — |
| `lib/ledger` | Pure functions: balances, debts, profit, summaries over entries | `lib/money` |
| `lib/db` | Typed Supabase queries (entries, customers, shops) | Supabase |
| `lib/agent/tools` | Tool schemas (zod) + server handlers | `lib/db`, `lib/ledger` |
| `lib/agent/run` | Agent loop: system prompt, tool calls, repair-once, limits | Anthropic SDK, tools |
| `app/api/chat` | POST message → streamed agent reply + proposals | `lib/agent/run` |
| `app/api/entries/confirm` | Writes a confirmed proposal (idempotent) | `lib/db` |
| `app/api/demo` | Clones the seed shop for a visitor session | `lib/db` |
| UI: `Chat`, `ReceiptCard`, `DebtList`, `SummaryCards`, `MicButton` | Screens | API routes |

### Agent tools
- `propose_entries(entries[])` — **never writes**. Each entry: `type` (`sale` | `purchase` | `expense` | `credit_given` | `payment_received`), `item?`, `quantity?`, `unit?`, `amount_kobo`, `customer_name?`, `due_date?`, `note?`. Server validates with zod, resolves customer names to existing customers (or marks as new), stores the proposal with a `proposal_id`, returns it to the UI as a receipt card.
- `query_ledger({ period, types?, customer?, group_by? })` — server runs fixed parameterised SQL; returns rows/totals. The model only phrases the result.
- `list_debtors()` — customers with balance > 0, oldest due first.
- `draft_reminder({ customer_id, tone })` — returns customer, amount owed, due date; the model writes the Pidgin message; UI builds the `wa.me` link.
- When information is missing (price, customer, which item), the agent asks **one short question** instead of guessing.

### Data model
- `shops(id, owner_id null, name, is_demo, expires_at, created_at)`
- `customers(id, shop_id, name, phone null, created_at)`
- `entries(id, shop_id, type, item, quantity, unit, amount_kobo bigint, customer_id null, due_date null, raw_text, proposal_id unique, created_at)`
- `proposals(id, shop_id, payload jsonb, status pending|confirmed|discarded, created_at)`
- `chat_messages(id, shop_id, role, content, created_at)` — for context; last 20 sent to the model.
- Debt of a customer = Σ `credit_given` − Σ `payment_received`.
- A sale paid partly on credit is stored as `sale` (full amount) + `credit_given` (unpaid part).

## 4. Error handling

- Claude error or > 20 s: keep the user's text, show *"Network slow, abeg try again"* with a retry button.
- Proposal fails zod: one automatic repair request to Claude with the validation error; if it still fails, the agent asks the user to rephrase. Nothing is saved.
- Amounts like "45k", "4.5k", "forty-five thousand", "₦45,000": model converts; user always sees the final figure on the receipt card.
- Double confirm: `proposal_id` unique on `entries` → second confirm is a no-op returning the existing entries.
- Demo limits: 30 messages per demo session, `max_tokens` 1024 per call; beyond that, invite to create an own shop.
- Rate limit per IP on `/api/chat` to protect the API key.

## 5. Testing

- **Pidgin eval set**: ~30 real-style sentences with expected entries (credit sales, partial payments, purchases, expenses, multi-entry sentences, ambiguous ones that must trigger a question). Run against live Claude; report pass rate; target ≥ 90 %.
- **Unit tests** (Vitest): `lib/money`, `lib/ledger` (debts, profit, day/week summaries, kobo rounding), zod schemas, idempotent confirm.
- **E2E** (Playwright, mobile viewport): open demo → log a sentence → confirm → ask "who dey owe me" → tap Remind → `wa.me` link correct.

## 6. Design direction

Market notebook: receipt cards like torn notebook paper, warm palette, large type readable in sunlight, thumb-sized buttons. Signature moment: the messy sentence visibly transforms into a clean receipt card. Detailed visual direction comes from the design-playbook process (brief → three concepts → pick → build).

## 7. Deliverables

- Public GitHub repo `duongnq2798/owobook` with README (problem, demo link, stack, credits for Claude, Supabase and libraries).
- Live link on Vercel.
- Demo video script (≤ 2 min: problem → demo → what's next); owner records and posts on X with #zurahack and @zura_hack.
- Workspace write-up ("What it does and how you built it").

## 8. Schedule

- **Day 1 (18 Dec):** scaffold, DB schema + seed, `lib/money`/`lib/ledger`, agent logging flow end to end.
- **Day 2 (19 Dec):** ask-the-book, debts + reminders, summaries, design build, deploy.
- **Day 3 (20 Dec, morning VN):** eval set, E2E, README, video script; owner records and submits.
