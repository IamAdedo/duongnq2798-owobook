# Zura Hack: Beta Edition — submission

**Project name:** OwoBook

**One-line description (≤ 120 chars):**
A Pidgin-speaking AI credit book for market traders: say what you sold, confirm the slip, see who owes you.

**Track:** AI and agents

**Links**
- Code: https://github.com/duongnq2798/owobook _(after the repo is public)_
- Live: _Vercel URL after deploy_
- Demo video on X: _link after posting (≤ 2 min, #zurahack, tag @zura_hack)_

## What it does and how we built it

Many market traders sell on credit and keep the record in an exercise book or in their head. OwoBook lets them keep that book by talking, in Pidgin or English.

A trader types or says a line like “I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday.” A Claude agent turns it into a slip: a ₦45,000 sale and ₦25,000 owed by Mama Ngozi, due Friday. The trader swipes the slip into the book or presses Confirm; nothing is written before that, and confirming twice still writes it once. The Owed screen shows the money outside with late customers first. For any of them, OwoBook drafts a short, polite Pidgin reminder and opens WhatsApp with it, so the message goes from the trader's own number. The Summary screen gives sales, spending, estimated profit and debts for today or the week; tapping a total lights the book lines it came from.

How it is built:
- **Agent:** Claude (`claude-sonnet-5-5`) via the Anthropic SDK with four tools (propose entries, query the ledger, list debtors, draft a reminder). The agent cannot write: it only proposes; a Postgres function writes a confirmed slip once, under a row lock. All totals are computed by the server from saved entries in integer kobo; the model only puts them in words.
- **App:** Next.js 16, React 19, TypeScript, Tailwind 4, Motion (the slip gesture), mobile-first.
- **Data and sign-in:** Supabase (Postgres with deny-all row-level security, email-link auth). Every visitor can open a private demo shop, wiped after 24 hours.
- **Quality:** Vitest unit, repository, agent and route tests; Playwright e2e on a phone profile with accessibility checks; a 30-case Pidgin eval run against the real model.
- **Tools used:** Claude Code (Claude Opus) for design and implementation, Claude Sonnet as the in-app agent, Supabase, Vercel, and the taste-skill and Hallmark design kits for the landing-page concepts.

## Video script (≤ 2:00)

| Time | Picture | Words |
|---|---|---|
| 0:00–0:15 | Landing hero: “Credit book for market traders”, the phone with ₦42,000 outside | “Market traders sell on credit every day and keep it in an exercise book. Money outside gets forgotten. OwoBook is a credit book you talk to, in Pidgin.” |
| 0:15–0:35 | Phone: Try the demo shop → type/talk the rice line | “I sell 3 bag rice 45k give Mama Ngozi, she pay 20k, remain go come Friday.” |
| 0:35–0:55 | The slip appears; swipe it into the book; tap Confirm again → “Already in the book. Written once.” | “Claude writes a slip. Nothing goes in the book until I confirm. Confirm twice, it still writes once.” |
| 0:55–1:15 | Owed: ₦ outside, Brother Tunde 3 days late; Remind → draft → Open in WhatsApp | “Who dey owe me: late ones first. One tap drafts a polite reminder, and it goes from my own WhatsApp.” |
| 1:15–1:30 | Summary: This week → tap Sales → lines light up | “How market be: every total traces back to the lines in my book.” |
| 1:30–1:50 | Landing “Six rules OwoBook keeps in code”; terminal: tests passing | “The AI never writes and never does the maths: the server counts in kobo, and tests and a Pidgin eval check the rules.” |
| 1:50–2:00 | Close: “Try the demo shop” | “Next: offline mode and voice notes. OwoBook, built for Zura Hack. Try the demo shop.” |
