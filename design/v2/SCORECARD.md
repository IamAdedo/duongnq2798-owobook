# OwoBook concepts: scorecard

Scored 1–5 from the contact sheets (`preview-top.jpg`, `preview-full.jpg`), the agents' gate reports and `PLAN.md` files.

| Criterion | A — "The trader talks" | B — "Money wey dey outside" | C — "Ask the book" (Hallmark) |
|---|---|---|---|
| Reads as a real company in 10 s | 4 — clean, confident, but generic SaaS feel | 5 — the most finished; reads like a funded fintech | 4 — editorial and distinctive, slightly austere |
| Real product UI is the hero | 4 — slip + book card, good | 5 — "Who dey owe me" with ₦ outside, late flags, reminder open | 4 — Ask screen with day card; phone frame is thin |
| Journey complete (action, rules, evidence, FAQ, limits) | 5 — steps, rules with proofs, ask/remind, status, FAQ | 4 — line→slip, reminder from the customer's side, rules, status; no FAQ | 4 — trace, slip, rules tabs, reminder, status; no FAQ |
| Trust tone fits the trade | 4 — light, plain | 3 — dark + gold feels premium/banking; phone mocks stay light, which the app needs for sunlight | 4 — cool paper, ledger-like |
| Type, palette, spacing made for this client | 3 — biro blue fits, but it is generic | 4 — Funnel Display has character; gold = trade, wrapper-knot metaphor is local | 4 — exercise-book page with margin line, very on-trade |
| Differs from registry | **2 — repeats Standing almost exactly** (white-link-blue, Host Grotesk + JetBrains Mono, collage, grain-gradient, iris-opens). Allowed (Standing is not in the last three) but it would look like the last project | 4 — new accent, face, triptych hero, moments | 5 — magenta, Hanken + Newsreader, settled hero, trace moment |
| Mobile (390) as crafted as desktop | 4 | 3 — rules plates read thin on phone (open `no-visual` FAIL) | 4 |
| No visible defects | 4 — empty space under hero proof line | 3 — 2 open gate FAILs (diagram scroll-reveal at 1440, rules at 390) | 4 — chips wrap to two rows; empty band under rules panel |
| Honesty | 5 | 4 — example names/amounts (Mr Okon, Iya Basira, ₦86,500) don't match the app's demo shop; "Each one is covered by tests" must be checked | 5 |
| **Total** | **35** | **35** | **38** |

## Verdict (recommendation — the owner picks)

- **Base: B.** The owner already likes it; it tells the strongest story (the money owed is the trader's real pain) and its hero is the most convincing product screen.
- **Borrow from A: the signature interaction "file the slip"** — swipe the slip (or press Confirm) and it slides into the book; pressing again says "Already in the book. Written once." It sits on the core moment of the app and of the demo video. B's swipe-to-"Paid back" becomes a normal button, so the app keeps one signature.
- **Borrow from C: "tap a total to light its lines"** on the Summary screen and the landing's rules section — it shows guarantee 2 (every number comes from the book) instead of claiming it.
- **App screens stay light** (as in B's phone mocks) for readability outdoors; the dark + gold stays on the landing page.

### Fix before building
1. B's open gate FAILs: the lanes diagram's colour transition on scroll (#status), and the rules plates at 390.
2. Example data on the landing must match the app's demo shop (Mama Ngozi ₦25,000 due Fri, Brother Tunde ₦12,000 3 days late, Aunty Ada ₦5,000); total outside = ₦42,000.
3. "Each one is covered by tests": true for 5 of 6 rules in unit/route tests; rule 3 (unclear line → question) is covered by the Pidgin eval, not a unit test. Reword to "Each one is checked by tests or the Pidgin eval".
4. CTAs: "Try the demo shop" → `/app?demo=1`, "Open my own book" → `/signin`.
