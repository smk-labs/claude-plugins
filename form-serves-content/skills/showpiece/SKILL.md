---
name: showpiece
description: >-
  Design or redesign a website, shop or theme so it is outstanding at what it is for: from one open question about the
  goal, through real reference sites, to a result judged against the best in the world, with the technology chosen to
  serve it. Use for "beautiful", "next level", "out of the box", "redesign it completely", «خفنش کن», «از نو طراحی کن»,
  or hours of design iterations with several agents. For pages that prove facts (track records, reports), read
  form-serves-content too.
---

# Showpiece

**Goal:** a website that makes its owner stop and say wow, and that is outstanding at what it is for. Calm, minimal and polished is the ground it stands on, not the achievement.

**What outstanding means comes from the purpose.** At one end, a brand or campaign site lives on one unforgettable idea that only this client could own. At the other, a theme or template must suit everyone: there the wow must come out of whatever each client puts in, so it works for all of them. Being general is a harder brief, never a reason to be plain. Most work sits somewhere between. Decide where before anything else, and say so.

**Why this exists:** left alone, AI redesigns plateau. The first idea is safe, the hours go into polishing it, and each version is compared only with the one before. This skill's own first test (December 2026) ended there too: three hours gave a sensible, well-tested shop that its owner called "pretty ok" and liked slightly less than a run without the skill. The design was settled in the first hour, inside the production code, and the rest went into correctness. So here the risk is timidity, not excess. You have the owner's permission, their time and every tool; the only thing you owe first is to understand what they want.

## Agree once, then go

Read what exists first: the brand, the site, the repo, past conversations. Then ask one open question: **"In a few sentences, what is this for, and what would make you proud of it?"** The essence, the principles and the limits are in that answer; drawing them out is your work, not the owner's. Don't hand them a questionnaire.

Answer with your reading of it in a few lines: the purpose, who it is for, what they should feel and do, what it must never become, and what you chose for everything they left open (languages, boldness, time). Add a handful of real sites, each with what you would take from it, since people recognise what they want faster than they describe it. Ask something more only when two readings would lead to two different sites.

Keep it in a short `BRIEF.md` in the project, with the owner's own words on top. Write down what would amaze them, not only the limits: every "never" you add on their behalf costs ambition, so keep only those they would defend. Their yes, or "go", is the only gate. After it, decide everything yourself; only spending money, publishing and deleting still need a question. If their reaction shows you misread the purpose, fix the brief first, then the design.

## Find the right company

Look for sites that match the purpose and the ambition, not only the category; the best lesson is often from another field. One site may give the whole direction, another a single section, module or small detail worth having. Awwwards searches by word (`awwwards.com/inspiration/search?text=perfume`) and by tag (`/websites/<tag>/`), Land-book by word (`land-book.com/?search=coffee`). An award says others liked it, not that it fits: look yourself.

`node <this skill>/../form-serves-content/scripts/walk.mjs <url> <out-dir>` reads a page the way a visitor does and saves contact sheets, the text and the page's own code. `PHONE=1` shows the phone. `START=1300 STEP=80` makes a film strip of one transition, which is how you see motion. Read `code/` to learn how an effect is built; for big minified bundles, [REA](https://github.com/morluto/rea) (`rea analyze-javascript-application <code-dir>`) maps the modules. Take the principle and the technique, never the code, the assets or the look.

## The idea chooses the technology

Start from the purpose, not from an effect, and say the idea in one sentence. For a brand site, if a competitor could swap in their logo and it would still fit, it isn't the idea yet. For a theme it is the reverse: dress it as very different clients (one with superb photos, one with none, another language, another trade) and it should look made for each of them.

Then make it real with whatever serves it, chosen fresh each time. It may be type alone, drawing, photography, film, sound, live data, a tool people use, a game, a scene in 3D, physics, or perfect stillness. Scroll stories and 3D are answers to some briefs, not signs of quality. Any library or platform feature is allowed, including one you have to learn; check its current docs, since what you remember may be old.

Put the boldness where the purpose wants it, in one place or in the finish and the extras, and let the rest be quiet around it. Buying, reading and finding stay easier than on a plain site.

## Go far

- **The moment first.** Before any full page, build the ten seconds that would make the owner stop. Try several, each from a different idea and not a different palette, as loose standalone prototypes outside the product's code, where nothing has to be correct yet and anything can be thrown away. Work in motion and touch from the first sketch; a still picture or a description can't show whether it is alive. Separate agents help, as each thinks better without seeing the others: give them the goal and the owner's words, not your idea.
- **Show it early.** Put the moments on one page the owner can open on their phone, and ask only which one stops them. Keep going with the strongest while they look. "Pretty ok" means no: take another idea instead of improving that one.
- **Then all the way.** Carry the moment that won through the whole site: the states between, the phone as its own design, loading, empty, errors, the small detail someone will notice on the third visit. Type, spacing and light deserve as much care as the big moment. Edge cases, tests and code review come after the owner is moved, in time of their own.
- **When progress slows, change the question.** Another round of polish is the plateau. Ask what the best of the owner's picks would do here that ours doesn't, rebuild the weakest part from nothing, or go back to another idea.
- **Use the time agreed.** Set yourself targets that would impress the owner, and write in `BRIEF.md` what you tried, what you learned and what is next, so a later session continues instead of restarting.
- **Small-change rules are off here.** Ponytail, "smallest diff" and "no new dependencies" work against this goal, so using this skill suspends them for the design work. Agents you start get those rules injected again, so tell them too. Safety, privacy and the project's own conventions still hold.

## Judge with fresh eyes

Judge the running page, moving, on phone and desktop; code and memory both flatter. Then give a new agent the brief and unlabelled contact sheets of ours among the owner's picks, and ask which is weakest and why, and what the idea is. The middle of that list is a miss, however good the company. You are done when ours is among the ones the judge would show a friend, the judge can say what it is for and what makes it special without being told, and someone in a hurry can still do what they came for.

Last, check what beauty tends to break: reduced motion, keyboard, contrast, a mid-range phone, the first seconds of loading, real content in every language the site speaks. Use real, licensed photos (the `getpix` plugin) unless the owner wants otherwise. A server without a graphics card draws 3D slowly, so it can show you a picture but not smoothness; say so and ask the owner to try it on a phone.

Show the owner the page itself and the idea in one sentence. Say plainly what is still weak.
