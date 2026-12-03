---
title: "How I help my LLMs navigate the library"
date: TBD
description: "We keep letting LLMs search until they find what they need, in our codebases and in our knowledge bases. A library doesn't work that way, and our agents shouldn't either."
tags: [agentic-ai, context, architecture]
featured: false
readTime: TBD
---

<!-- OUTLINE: replace the notes in each section with prose. -->

## Hook

- A scene from your own work: an agent (or coding assistant) running grep after grep,
  opening file after file, or firing query after query at a vector store before it lands
  on the thing it needed. Or never lands on it, and answers anyway.
- The question: why do we accept "it'll find it eventually"?

---

## The library metaphor

- A library has millions of books, and nobody reads the shelves front to back.
  You go to the catalogue, the catalogue sends you to a section, the section sends you to a shelf.
- The structure is the expertise. A good librarian is fast because of the system, not because they read faster.
- What we hand LLMs today: the whole building, no catalogue, and "good luck."

---

## Two versions of the same problem

1. **Codebases.** Coding agents explore by reading. In a large repo every exploratory read
   is a call, tokens, and time, and the context fills with files that didn't matter.
2. **Knowledge bases.** Agents connected to a vector DB write their own queries.
   Bad query, bad chunks, retry, or worse, a confident answer built from the wrong chunks.

Both come down to *navigation by trial and error*.

---

## The cost of browsing

- More LLM calls means more latency and more spend.
- Context pollution: irrelevant material crowds out relevant material
  (tie back to the working-memory post).
- Hallucination risk rises when retrieval is weak and the model fills the gap.
- Non-determinism: two runs of the same task take different paths.

---

## The principle: guide it there the first time

- Put the navigation knowledge *outside* the model: a map, a catalogue, a typed tool.
- Let the model do the part it's good at (reasoning over the right material),
  not the part it's bad at (exhaustive, stateless searching).
- Callback to "Do you really need an LLM?": the model doing 10–20% of the work,
  with engineering doing the rest.

---

## What's coming in this series

- **Part 2: Codebase navigation.** Small AGENTS.md / CLAUDE.md files per folder that say
  what each file is responsible for, and what that did to call count and time-to-change.
- **Part 3: Knowledge base navigation.** A watsonx Orchestrate agent on a vector DB:
  purpose-built query tools vs. letting the LLM write queries, with call counts and answer quality.

---

## Closing

- One-line takeaway, something like: "Don't make your model a faster browser. Give it a catalogue."
