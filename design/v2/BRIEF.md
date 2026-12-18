# OwoBook: landing page + app brief

## What is sold
OwoBook is a free web app (installable on Android as a PWA) that keeps the books for a Nigerian market trader. The trader types or says what happened in their own words, Pidgin and English mixed, and an AI agent (Claude) turns it into clean ledger entries: sales, purchases, expenses, goods given on credit and money paid back. It answers questions about the shop from the real numbers and drafts polite Pidgin reminders for customers who owe. Status: **beta**, built during Zura Hack: Beta Edition (Dec 2026), AI and agents track. Open source (public GitHub repo, licence MIT).

How it works:
- Type or speak one line: *"I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday."*
- The agent proposes the entries on a slip: sale ₦45,000; Mama Ngozi owes ₦25,000, due Friday.
- You confirm or fix the slip. Only then is it written in the book.
- Ask the book anything: *"How much I make today?"*, *"Who dey owe me pass?"*. Answers come from the saved entries.
- Tap **Remind** on a debtor: a polite Pidgin message opens in WhatsApp, ready to send from your own phone.

## Guarantees / rules (enforced in code and covered by tests in the build)
1. **Nothing is written without your confirm.** The agent can only propose; the server writes a slip only when you tap Confirm. Tapping twice writes it once.
2. **Every number comes from the book.** Totals, profit and debts are computed by the server from saved entries; the AI only phrases them. It cannot invent a figure.
3. **When the line is unclear, it asks.** Missing price, customer or item → one short question, no guess, nothing saved.
4. **Money is counted in kobo.** Whole numbers, no rounding drift. Shown as ₦45,000.
5. **Reminders go from your phone.** OwoBook never messages your customers itself; it opens WhatsApp with the text and you press send.
6. **The demo shop is yours alone.** Each visitor gets a private copy of an example shop, deleted after 24 hours.

## Who buys
- **Primary:** a market trader in Nigeria (rice, oil, provisions, phone accessories) who sells on credit, keeps the book in an exercise book or in their head, and loses money to forgotten debts and unclear daily profit. Mid-range Android phone, slow data, reads easily in Pidgin and English.
- **Second reader:** the customer who owes (e.g. "Mama Ngozi"). They never chose the app, but they receive its reminder, so it must be respectful, clear about the amount and never shaming.

## Main action
"Try the demo shop". Secondary: "Open my own book" (email magic link).

## Real evidence (use as-is, never invent more)
- Event: Zura Hack: Beta Edition, online, 7–20 Dec 2026, AI and agents track — https://www.zura.com.ng/hackathon/beta-edition
- Model: Claude (Anthropic), via the official SDK. Database: Supabase. Hosting: Vercel.
- Source: GitHub `duongnq2798/owobook` (public at submission).
- No users, numbers, testimonials or press exist yet. Do not show any.

## Honesty rules (hard)
- No invented customers, logos, testimonials, user counts, revenue or "trusted by". No fake stats (no "X% of traders…" claims).
- Example data inside a UI mock is clearly example data (an "Example shop" label; names like Mama Ngozi, Brother Tunde are demo customers).
- Say **beta** where the user commits data (sign-in, first entry) and on a limits line: "Beta. Free. Your book stays yours; demo shops are wiped after 24 h." No scary banner.
- No violet or lavender (taste-skill rule).
- Real full-colour icons only for things really used (`icons.mjs`): WhatsApp, Claude/Anthropic, Supabase, Vercel, GitHub.

## Kind for taste-skill
- page type `software`, site-kind `consumer app` (mobile-first tool for small traders), kind `ai-tool / fintech-lite`
- radius `round` (consumer product)
- Language: `en` (UI and copy in plain Nigerian English; example lines and the agent's voice in Pidgin)
- The app itself is mobile-first: design the hero app-frame at phone size (a phone screen), not a desktop dashboard.
