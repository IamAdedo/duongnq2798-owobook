# OwoBook, concept A: "The trader talks, the book writes"

kind: software (page type software, site-kind software; an AI bookkeeping app, mobile-first, for Nigerian market traders)

deal: hero `collage` (deal.mjs --type software --has ui) · palette `white-link-blue` ("Sheet and biro": white ground #ffffff, surface #f4f4f4, ink #111111, accent biro blue #1a4be0, hue ~228) - it answers the trade's real tools, a white page and a blue biro, the two things every trader's book is written with · type `host` (Host Grotesk display 500 + text, JetBrains Mono for figures) · radius round (consumer app, brief) · lit ground `sky` · effect `grain-gradient` in the hero frame (effects.mjs, slots hero) · card ground: none (pick found no second grain id: the step panels take the lit ground plain) · nav `nav-cards` re-dealt to `nav-centre` (no photographs for its cards, sections.md section 2) · footer `footer-statement` · close `close-type` · rhythm `surface-pairs` (the rules section on `.ground-surface`) · buttons `pill` · mark `dots` · moments `iris-opens` (rules section) and `word-highlight` (statement section).

Clash checks: accent hue 228 is 40 deg from Scam Drill's teal (188), far from tangerine (18) and moss (~80); sibling C took magenta 350; not violet. Display face Host Grotesk is new. Hero id collage is new (Ledgerline banner, Covered stage, Scam Drill counter; C settled). Moments iris-opens and word-highlight repeat none of the earlier ones.

Metaphor: **the shop's apprentice.** In a market stall the apprentice writes the chit and the madam or oga checks it before it goes in the book. OwoBook is that apprentice: it writes a slip from what you said and hands it to you; only your yes puts it in the book. (Sibling C took the ruled exercise-book page, so this page draws no ruled lines or margin line; the slip is the object.)

Signature interaction: **file the slip.** Swipe (drag) the apprentice's slip to the right, or press Confirm, and it slides off the chat into the book card beside the phone; the book's line count and today's sales update; a second press says "Already in the book. Written once." Not a hold, stamp, scrub or dial.

Voice: market-plain. Short English sentences that say what happens; the trader's own lines and the agent's replies in Pidgin; exact naira figures with the ₦ sign; no jokes in the rules or the FAQ; never "honest", "simply", "seamless".

## Sections (screens at 1440x900)

1. `hero` (1) - collage: h1 "AI bookkeeper for Nigerian market traders", lead, Try the demo shop / Open my own book, proof line "Beta, built at Zura Hack, December 2026". Picture (object): the Example shop chat screen at phone size on the grain-gradient frame, the trader's line and the proposed slip with Fix and Confirm; the book card at the frame's lower right. Motion: entrance; the signature swipe (user driven).
2. `how` (1) - steps: "From one line to the book in 3 steps". Three cards with lit panels: say it (voice note and its words), it asks when unclear (one short question, the answer, then the slip), confirm (the book's new lines). Picture (use): live HTML fragments of the app. One loop: card 2's question-and-answer steps (data-ly-steps).
3. `statement` (1) - word-highlight: the numbers rule in one statement of about 30 words. Picture: type (moment).
4. `rules` (1, ground-surface) - iris-opens: "Six rules the book keeps", six cards, each a rule and what the app really does (a short app line in mono). Picture (parts): six small UI strips.
5. `ask` (1) - two cards 6+6: "Ask the book, then remind who owes". Card 1 the chat answering "Who dey owe me pass?" from the book; card 2 the WhatsApp draft with the real WhatsApp mark. Picture (use).
6. `status` (1) - "Beta, free and open source": the facts as ruled rows (status, price, licence, event with link, source) beside a stack card of the real Claude, Supabase, Vercel, GitHub marks. Picture (type and real icons).
7. `faq` (1) - "Questions traders ask": six answers, all open.
8. `footer.closing` (1) - close-type "Try the demo shop" with the big button, then footer-statement links and the legal row.

Why it moves: hero entrance, the name first then what to do; the slip swipe, the product's one promise done with a finger; iris-opens, the rules arrive as a new ground; word-highlight, the numbers rule read word by word; hover, every link answers.
