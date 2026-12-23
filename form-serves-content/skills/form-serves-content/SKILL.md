---
name: form-serves-content
description: Design data-led pages (track records, investor pages, reports, data stories) where the form makes the facts clear and trusted. Use when building or reviewing such a page, when asked to emphasize something, or when studying a reference site.
---

# Form serves content

For pages where facts must win trust. When the job is to be unforgettable, use the `showpiece` skill next to this one.

**Goal:** a few serious readers (investors, CEOs, bazaar veterans) understand the record correctly and trust it. Trust comes from facts shown with craft, never from what we say about ourselves. It is marketing, but quiet.

**The test:** every element, including motion, scroll and 3D, must make a fact clearer, truer or easier to remember. If it doesn't, cut it.

**Emphasis is form, not words.** To make something stand out, change the design: size, place, contrast with a baseline, its own scroll step, the one colored mark among grey. Never add adjectives, slogans or sentences. AI tends to say "important" in text. If the word count grows, the design failed.

**Moves that pass the test** (seen in the anthropic.com/institute articles and /economic-index):
- One visual unit carries the whole story (a square for a task, a dot for a person). Start with one case, then grow it to the whole.
- A pinned visual with short step cards. Each scroll step changes one thing. Scroll means time, or the next idea.
- Claim first, proof next: the finding as a short heading, the chart right under it.
- Show the position, not only the value: "1 / 51" over all 51 bars, 2.77× beside the expected 1, the median as a dashed line.
- Label lines directly. Use small multiples on one scale, and a toggle instead of three charts.
- Trust details: "How to read this", sources, footnotes, method, "last updated", downloadable data, honest limits.
- A paper-white background, one serif voice, mono type for numbers, and color only where it means something.

**Inspiration, not a template:** [Your thoughts on AI](https://www.anthropic.com/institute/your-thoughts-on-ai/), a near-perfect example: minimal and clean, yet stunning. One quote fills the screen, the view pulls back to a wall of quotes, then to a globe made of dots. Dots scatter and gather into each chapter's drawing (doors AI opened or closed, a fenced garden of what people want to protect) and end as a crowd of people. One material, one idea, a near-white page, and the breathtaking moment is itself the fact: half a million voices. Bring that ambition and find what your own content could become; don't copy its look.

**Never:** scroll hijacking, motion as decoration, numbers without a source, slogans, stock photos, or content that is visible only through animation. Everything must work with motion off and on a phone.

**Build:** plain HTML, CSS and SVG, CSS scroll-driven animations and a little JS. Add a library only if it saves real work.

**See references fully.** One screenshot misses scroll steps and data that loads late. Walk the page like a reader:
`node <this skill>/scripts/walk.mjs <url> <out-dir> [max-shots]` takes one screenshot per scroll step and saves contact sheets (`sheet*.jpg`), the visible text, the page controls and the page's code. Its first lines list the options: phone view, film strip of a transition, time limit. Read the sheets before you judge, and delete the folder when done. To learn how a feature is built, read its code, and keep evidence apart from guesses (the REA habit: github.com/morluto/rea).
