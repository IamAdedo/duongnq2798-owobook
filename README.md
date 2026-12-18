# OwoBook

**A credit book for Nigerian market traders that you talk to in Pidgin or English.**
Tell it what happened at the stall; it writes a slip; the slip goes in your book only when you confirm it. It keeps who owes you, puts the late ones first, and drafts a polite reminder you send from your own WhatsApp.

Built during **Zura Hack: Beta Edition** (December 2026), AI and agents track.

- Live: https://owobook-lemon.vercel.app
- Demo video: https://x.com/duongngdev/status/2133790392231546952

| Landing | Slip | In the book | Reminder | Summary |
|---|---|---|---|---|
| ![Landing](docs/screens/landing.png) | ![Slip](docs/screens/slip.png) | ![Saved](docs/screens/saved.png) | ![Reminder](docs/screens/reminder.png) | ![Summary](docs/screens/summary.png) |

## The problem

Many market traders sell on credit and keep the record in an exercise book, or in their head. Money given on credit is easy to forget, and asking for it is awkward. Bookkeeping apps expect forms, categories and English.

## What it does

1. **Log by talking.** “I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday.” OwoBook proposes a slip: a ₦45,000 sale and ₦25,000 owed by Mama Ngozi, due Friday.
2. **File the slip.** Swipe the slip into the book, or press Confirm. Nothing is written before that. Pressing twice still writes it once.
3. **Who dey owe me.** The money outside, the late customers first, with days late.
4. **Remind.** OwoBook drafts a short, polite Pidgin message with the name, amount and day, and opens WhatsApp with it. You press send, or you don't.
5. **How market be.** Today or this week: sales, spent, estimated profit, owed. Tap Sales or Spent and the book lines it was added from light up.

The **demo shop** gives every visitor a private copy of an example shop (a week of sales, three customers who owe), wiped after 24 hours. “Open my own book” signs in with an email link.

## Guarantees, and where they live

| Rule | Where it is enforced |
|---|---|
| Nothing is written without your confirm | The agent has no write tool; `propose_entries` only stores a proposal. `confirm_proposal` (SQL, row lock) writes it once. Tests: `tests/agent.test.ts`, `tests/routes.test.ts`, `tests/repo-memory.test.ts` |
| Every number comes from the book | Totals and debts are computed in `lib/ledger.ts` from saved entries; the model only words them. Tests: `tests/ledger.test.ts`, `tests/agent.test.ts` |
| When the line is unclear, it asks | Prompt rule plus the Pidgin eval (`evals/pidgin.json`, `npm run eval`) |
| Money is counted in kobo | Integer kobo everywhere (`lib/money.ts`), shown as naira. Tests: `tests/money.test.ts` |
| Reminders go from your phone | `wa.me` link with the text; OwoBook never messages customers |
| A demo shop is yours alone | Signed HMAC cookie, per-shop queries, 30-message cap, 24 h expiry. Tests: `tests/routes.test.ts` |

Pidgin eval: 30/30 cases pass against `claude-sonnet-5-5` (18 Dec 2026; `npm run eval`).

Limits: beta; no offline mode yet; voice input uses the browser's speech recognition where available (Chrome on Android); the eval measures the agent on 30 written cases, not on real traders.

## How it is built

- **Agent:** Claude (`claude-sonnet-5-5`) through the Anthropic SDK, with four tools: `propose_entries`, `query_ledger`, `list_debtors`, `draft_reminder`. Tool inputs are validated with zod; one repair round on a bad call, then it gives up politely. At most 5 model calls per turn.
- **App:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind 4, Motion for the slip gesture, Lucide icons.
- **Data:** Supabase Postgres with row-level security on and no policies (deny-all); the server uses the service role. Email-link sign-in with Supabase Auth.
- **Tests:** Vitest (unit, repo, agent with a scripted model, route handlers), Playwright e2e on a Pixel 7 profile with axe checks, and a 30-case Pidgin eval against the real model.

```
lib/money.ts        kobo, ₦ formatting, "45k" parsing
lib/period.ts       Lagos-time periods
lib/ledger.ts       debtors and summaries from entries
lib/agent/          prompt, tools, run loop, scripted fake model
lib/repo/           memory and Supabase repositories
app/api/            chat, confirm, debtors, summary, demo
app/app/            Book, Owed, Summary screens
public/site/        landing page
supabase/migrations the schema and confirm_proposal()
```

## Run it

No keys needed for the demo with the in-memory book and the scripted model:

```bash
npm install
node scripts/dev-demo.mjs 3100      # http://localhost:3100
```

With Claude and Supabase, copy `.env.example` to `.env.local`, fill it in, run the migration in `supabase/migrations`, then `npm run dev`.

```bash
npm test          # unit and route tests
npm run e2e       # Playwright (uses installed Chrome; PW_CHANNEL=chromium to use Playwright's)
npm run eval      # Pidgin eval against Claude (needs ANTHROPIC_API_KEY)
```

## Credits

Claude by Anthropic (the agent, and Claude Code for building it), Supabase, Vercel, Next.js, React, Tailwind CSS, Motion, Lucide, zod, Vitest, Playwright, axe-core. Fonts: Funnel Display, Funnel Sans and DM Mono (SIL Open Font Licence). The landing page was built with the taste-skill design kit.

## Licence

MIT
