---
name: harness-principles
description: Principles for building agents and harnesses around frontier models (Opus 5.5, Fable 5.x, GPT-6.x), from product agents to Claude Code agents, skills, prompts and CLAUDE.md. Read before you write, review or cut a system prompt, tool set, skill, agent definition, memory/compaction scheme, subagent split, budget or eval for one.
---

# Harness principles

**The bet:** what we decide in advance for the model helps weaker models and holds back stronger ones. With frontier models, the harness that decides the least wins on quality, cost and speed together.

Deleting structure is only half of it. When you hand a decision back to the model, also hand it the lever for that decision:
- a timeout it sets itself;
- a context it can edit;
- a meter showing what it has spent.

A bash-only harness that still fixed a 6-step checklist and a 30-second timeout scored 3.5 points lower and cost 35% more.

Evidence (sources at the bottom):
- **Freehand.** The harness gives the model one `bash(command, timeout_s)` tool, a transcript file it can edit, and a one-line meter after each turn.
  - Against Claude Code, Codex and Gemini CLI on Opus 5.5, GPT-6-astra and Gemini 4 Carbon, it won 11 of 11 settings.
  - It averaged +5.1 points at 49% lower cost per task (30–74% across settings). The other harnesses took 17–62% longer.
  - All runs used `effort=high` inside isolated containers.
- **Claude Code** cut more than 80% of its system prompt for Opus 5 / Fable 5 with no measurable loss on coding evals.

## Principles

1. **State the goal, the reason and what done looks like. Don't prescribe steps.** Prescribe steps only when their order or completeness truly matters.
   - Replace a fixed rule with a rule that adapts to the situation. "Avoid comments" was wrong in docstring-heavy code; "match the surrounding code's comment density, naming and idiom" isn't.
   - For each rule you keep, say when it applies and why.
2. **Engineer what the model sees, not what it does.** A true fact in the data or a tool result beats a rule in the prompt. Make a mistake impossible or visible in the environment instead of forbidding it in prose.
3. **Show the real meter, and say how to spend it.**
   - After each turn, report context size, tokens (including the cached share), cost, elapsed time and the actual limits.
   - Say whether to finish fast or use the full budget.
   - Size budgets for today's model. Opus 5.5 always has thinking on, so a budget sized for older models is now too small.
     - With a visible but unenforced 6k-token countdown, Claude stopped early and resolved 41% of late tickets; at 40k it resolved 100%.
     - A visible clock lets it pace itself and keep more subagents running in parallel.
   - Hard caps stay as backstops, not as the planning signal.
   - If it stops early, name the kinds of stop to avoid, but keep required approvals.
4. **General tools over narrow ones.** Use a shell, SQL and files.
   - Restoring Codex's prompt and specialized tools inside Freehand cut accuracy by 2.5–3.8 points and raised cost by 53–68%. This was the single biggest factor.
   - Tool schemas alone are a 5–15K-token prefix carried on every turn, against 0.35K for one bash tool.
   - With general tools, the model writes a script for the task instead of chaining tool calls. On the Fermat's Last Theorem proof, swapping a coordination platform for git and SQL finished faster on one-third of the output tokens.
   - Keep a narrow tool only when it enforces a boundary (a write to customer data, an approval gate, a secret) or testing shows it helps.
5. **Put safety in the environment, not the prompt.** General tools need a container, scoped tokens, read-only DB roles and approval gates on writes. Freehand has no sandbox and is meant to run in a container or VM. Repo and tool content the model reads is untrusted input, not instructions.
6. **Let the model own its context and time.**
   - The model edits and prunes its own history and sets its own command timeouts, so it waits instead of polling.
   - Self-managed memory is a cost lever, not an accuracy lever. Against compaction at 90% of context, accuracy was the same and cost 7–19% less.
   - Models leave short tasks untouched and prune at subtask boundaries on long ones. On one long task, peak context was 5× lower and cost 66% less.
   - Keep compaction as a fallback only.
7. **Effort is a parameter, not prose.** If work comes back shallow, raise `effort` before adding instructions.
   - Drop boosters (IMPORTANT, MUST, CRITICAL, "be extra careful"). "Be extra careful" cost +11% for nothing.
   - Drop scripted reasoning, `<brainstorm>` tags and think tools. With Opus 5.5, asking it to write out its reasoning can get the request declined.
8. **Verify once, at the end, against explicit completion criteria.** Feed specific failures back and cap retries.
   - Opus 5-class models check their own work unprompted.
   - A "look it up again" ritual cost +23%, and a reviewer on every tool call cost +89%, neither with any gain.
9. **Delegation is the model's call.** Say when delegating is worth it; don't mandate it.
   - Forcing fact-finding to a specialist cost +55%, because the main agent repeated the lookups anyway.
   - One agent using skills to manage its context often beat a fixed team of specialists. Split work by the context it needs, not by an org chart.
10. **Always-loaded text is the costliest text.**
    - Keep system prompts, tool lists, per-turn context and CLAUDE.md minimal, and put detail behind a one-line pointer read on demand.
    - Don't inject runtime reminders. Claude Code injected 38–199 per task, roughly doubling the number of turns.
    - Keep the stable prefix byte-stable so the prompt cache hits. Pruning at a subtask boundary rebuilds the cache once but lowers the cost of every later turn.
11. **Match the scaffolding to the model tier.** On Terminal-Bench 4, the first-party harness beat Freehand by 5–7 points on lower-tier models (Sonnet 5.5, GPT-6 Sol, DeepSeek V4.1 Flash).
    - The same DeepSeek harness that helped Flash hurt Opus 5.5.
    - Cheap bulk models can keep their crutches; frontier models get the minimal harness.
    - Measure where a model sits rather than assuming. The tiers move with every release.
12. **Give unattended agents a way to report problems.** A "report issue" tool catches a missing file, a dead credential or a tool that fails silently. These are harness faults that would otherwise look like model failures.
13. **Every line earns its place, and evals decide.** Add a rule only after a real run fails without it, and remove it once the model no longer needs it. Run evals before and after every harness change and compare score, cost and time together.
14. **Build the smallest thing that works.** No machinery for cases that haven't happened.
15. **Truth over persuasion.** Say what is true, including "that isn't possible" and "that needs another plan". Never shade facts to sell or to please.

The next four come from running an in-product assistant, not from the benchmarks below.

16. **Fix the class, not the symptom.** When the model gets something wrong, find the mechanism that failed and fix it once for every case it covers.
    - An assistant that doesn't know which form is open, misses a plan upgrade and never receives an onboarding note has one problem, not three: its picture of the app goes stale and nothing tells it.
    - Prefer one general channel with a small policy table to a special case per symptom. A new signal should cost one row, not new plumbing.
17. **Right fact, right time, right size.** Sort what the model needs by how often it matters and what it weighs:
    - tiny and needed every turn (time, timezone, the page it's on): always, in the per-turn line;
    - small and important when it changes (a plan change, an item the user just paused): one exact line, once, on the next turn;
    - everything else: readable on demand, from live files the model reads when it needs them;
    - many or heavy changes: one line saying what changed and where to read it, never the payload.
    When reads are live, fresh data is free. What can be wrong is what the model already read, so report changes to what it has seen and let it decide whether to look again.
18. **The owner of a fact reports it; one place decides what it means.** The browser reports what only the browser knows (page, unsaved form, onboarding step); the backend owns its own state. Senders send plain facts or snapshots and don't decide what the model needs. One receiver diffs against what the model was last told and applies the policy, so the policy can change without touching the senders.
19. **Use the user's words in everything the model reads.** The model repeats the names it sees: tool and action names, descriptions, results and knowledge. Use the product's UI names, and keep internal names in code spans where the model needs them to query. Enforce it with a check that fails the build, not a prompt rule. A model can list backend type names it saw only in its tool schema, even when the prompt tells it to use UI labels.

## What a minimal prompt looks like

Freehand's whole prompt is about 200 words. It describes the runtime and prescribes nothing:
- the loop it runs in;
- "Nothing else is decided for you";
- its one tool;
- where its editable context lives and how to view an image;
- what the per-turn footer shows;
- "reply without a tool call to finish; say what was produced and where."

The footer is `[harness] turn <t> | context <c> tokens | total in <i> (cached <k>) out <o> | $<d> | <m> min elapsed`.

## Smells when reviewing a harness

- Step-by-step workflows or checklists.
- Boosters.
- Reasoning templates.
- Runtime reminders.
- Per-step reviewers or "double-check" passes.
- Mandated subagents or fixed specialist roles.
- Many overlapping single-purpose tools.
- Fixed timeouts or poll loops.
- Threshold compaction.
- Limits the model can't see, or budgets sized for an older model.
- Rules with no stated reason or scope.
- Long always-loaded text that changes from turn to turn.
- A fix that handles one symptom when the same mechanism fails elsewhere.
- Full state resent every turn, or state that silently never reaches the model.
- A sender that decides what the model needs.
- Internal or backend names in anything the model reads as prose.

For a structured pass:
- `/doctor prompt-audit` for CLAUDE.md and skills.
- `/claude-api prompt-audit` and `/claude-api harness-audit` for a custom harness.

## Sources (read in full and checked, 2026-12-10)

- Freehand: The Bitter Lesson Comes to Agent Harnesses (MSR, arXiv 2612.02442): §3 design, §5 ablations, Appendix B prompt — https://github.com/microsoft/FreeHand
- Lance Martin, "Unhobbling agent harnesses", claude.dev, 2026-12-08 — https://claude.dev/blog/unhobbling-agent-harnesses/. Its numbers come from a toy support-desk benchmark with planted anti-patterns, so treat them as illustrative.
