# OwoBook, concept C: "Ask the book at close of market"

Engine: Hallmark v2.0.0, headless (the four answers come from `../BRIEF.md`).
Inferred: material = the product built (no app exists yet, no photos); audience = Nigerian market trader on a mid-range Android; use = Try the demo shop; tone = exact, plain, a reference book you trust.

## The deal

- `deal --genre editorial` r0: Broadside, Manifesto, Solstice. All three skipped: vermilion / red at hue 24 to 33 sits inside ±30° of Ledgerline's tangerine.
- r1: Hedgerow (chartreuse 118, inside ±30° of Covered's moss), Formwork (safety orange, tangerine family), Dusk (periwinkle). All skipped.
- r2: Brutal (acid yellow 105, inside ±30° of moss), **Almanac (taken, 2/3)**, Specimen.
- **Theme: Almanac**, seed `owobook-pidgin-bookkeeping-agent-fe3f·5fa842a7·2026-12-18·r2`. Cool slate stock oklch(84% 0.012 245), a pale printed sheet, blue-black ink, one chart magenta oklch(45% 0.18 350). Magenta is 48° from tangerine, 135° from moss, nowhere near teal; not violet.
- **Type:** Hanken Grotesk 600 (heads) over Newsreader (body, labels), IBM Plex Mono for figures only. None of Red Hat, Schibsted, Instrument, Epilogue as display.
- **Draw 4fc14c:** shape Split Studio, hero Banner, nav search-led bar, footer index columns.
  - Swap: hero Banner -> **Settled** (Ledgerline used Banner; the phone-size screen is the strongest thing and wants half the first screen).
  - Swap: footer index columns -> **statement** footer (no real sitemap exists).
- **Effect:** none ambient. Almanac moves only state.
- **Moments:** (1) the follow-up chips in the hero swap the answer card, and a typed question gets an answer or an honest "no dey your book"; (2) tap a total on the day's page and the entries it was added from tint in magenta.

## Metaphor and signature

- **Metaphor:** the trader's exercise book at close of market. The 2A exercise book most traders already keep: a pale ruled page, one coloured margin line, each line a thing that happened in the stall. Here the margin line is the magenta; the page is Almanac's sheet.
- **Signature interaction:** ask the book, then trace the figure. Every total in an answer is a button that lights the lines in the book it was added from. Comes from the trade (checking the day's money against the book at closing), not a hold, stamp, scrub or dial.

## Sections (Split Studio: proof keeps the right side)

1. **Hero, Settled** - head "Ask your book how market went." + one sentence + Try the demo shop / Open my own book. Right: phone-size Ask screen of Example shop, "How market be today?", the day card (sales ₦128,000, spent ₦74,500, est. profit ₦53,500, owed ₦37,000, top item Rice, 5 bags), "from 14 entries in your book", chips "Who dey owe me?", "This week?".
2. **The day's page (lead row, proof 7/12)** - "Every naira points to a line." The 14 example entries on the exercise-book sheet; tap Sales / Spent / Owed and its lines light.
3. **Line, slip, confirm (Split 5/7)** - the trader's Pidgin line, the proposed slip (sale ₦45,000; Mama Ngozi owes ₦25,000, due Friday), Confirm / Fix, then the two lines in the book.
4. **Six rules (Switcher in a split)** - six guarantees as tabs on the left, each one's exact behaviour on the right. No script: all six show.
5. **The reminder (Split 6/6)** - the debtor line, the polite Pidgin draft, "Open in WhatsApp", sent from your own phone.
6. **Status (ink band)** - beta, free, open source (MIT, GitHub), built at Zura Hack: Beta Edition (link), Claude / Supabase / Vercel; the limits line; the two actions again.
7. **Footer, statement** - one closing line, real links.

## Example data (arithmetic checked)

Sales: rice 3 bags Mama Ngozi 45,000 + rice 2 bags cash 30,000 + oil 1 keg Brother Tunde 28,000 + tomato paste 1 carton 16,500 + sugar 5 packs 8,500 = **128,000**.
Credit: Mama Ngozi 25,000 (due Fri) + Brother Tunde 12,000 = **37,000**.
Spent: tomato paste 3 cartons 48,000 + sugar 10 packs 15,000 + truck pusher 2,500 + market ticket 1,000 + keke 3,000 + nylon bags 1,500 + food 3,500 = **74,500**.
Est. profit 128,000 - 74,500 = **53,500**. Entries 5 + 2 + 7 = **14**. Top item rice, 5 bags.
Week (Mon to Thu): sales 96,000 + 101,500 + 87,000 + 128,000 = 412,500; spent 61,000 + 70,500 + 62,000 + 74,500 = 268,000; profit 144,500; entries 12 + 13 + 12 + 14 = 51.

Honesty: no users, stats, quotes or logos. Example shop labelled on every product surface. Icons only for WhatsApp, Claude, Supabase, Vercel, GitHub (taste-skill icons.mjs, local files).
