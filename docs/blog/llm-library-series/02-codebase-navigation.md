---
title: "A card catalogue for your codebase"
date: TBD
description: "Coding agents waste most of their calls finding where to make a change. Small per-folder agent files that map what each file does cut that search down, and the numbers show it."
tags: [agentic-ai, context, developer-tools, architecture]
featured: false
readTime: TBD
---

<!-- OUTLINE: replace the notes in each section with prose. [DATA] marks where measurements go. -->

## Hook

- A concrete change request in a large repo, and the transcript of an agent hunting for
  the right file. Show the list of reads and greps before the first edit.

---

## Why agents explore the way they do

- No persistent memory of the repo, so every session starts cold.
- Search tools return *matches*, not *meaning*: grep finds the string, not the owner of the behaviour.
- A single root-level CLAUDE.md / AGENTS.md helps, but in a big repo it either
  stays too shallow or grows too large to be useful.

---

## The pattern: a catalogue at every shelf

- One small agent file per folder (AGENTS.md / CLAUDE.md, whichever your tool reads).
- Contents: what the folder is for, one line per file on what it is *responsible for*,
  key entry points, which neighbouring folders it talks to, and "if you need X, go to Y."
- The root file stays short and points down the tree.
- Example snippet: [insert a real, sanitized example]

```md
# src/billing/  — AGENTS.md
Handles invoice generation and payment reconciliation. Does NOT handle pricing (see src/pricing/).

- invoice_builder.py — turns an order into an Invoice; all line-item math lives here
- reconcile.py — matches processor webhooks to invoices; idempotency keys enforced here
- adapters/stripe.py — the only file that talks to Stripe
```

---

## The experiment

- Repo: [DATA: which repo, size in files / LOC, language]
- Agent / model: [DATA: e.g. Claude Code, Copilot agent, Cursor; model]
- Tasks: [DATA: 3–5 realistic change requests, from one-file fixes to cross-cutting changes]
- Setup A: no per-folder files (root file only, or none)
- Setup B: per-folder agent files
- Runs per task: [DATA]

---

## Results

[DATA: before/after table: LLM turns, file reads, greps, tokens, wall-clock, success]

- The headline number.
- Where it helped most (likely: cross-cutting tasks, ambiguous names).
- Where it didn't help, or hurt (stale maps, tiny tasks). Being honest here makes the post credible.

---

## Keeping the catalogue honest

- Stale maps are worse than none: the agent trusts them.
- Ways to keep them current: update in the same PR, a CI check that new files are listed,
  let the agent update the file as part of every change.
- How much to write: responsibilities and boundaries, not implementation details.

---

## Closing

- Tie back to the library metaphor and point to Part 3.
