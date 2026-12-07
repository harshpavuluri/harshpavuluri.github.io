---
title: "How I help my LLMs navigate the library"
date: TBD
description: "We keep letting LLMs wander until they find what they need, in our codebases and in our knowledge bases. A library doesn't work that way, and our agents shouldn't either."
tags: [agentic-ai, context, architecture]
featured: false
readTime: 6
---

Two things happen to me, over and over, that I've come to think are the same problem.

The first one is at work with clients. I help use case teams build their agents, and somewhere around the second or third check-in the same complaint shows up: *why is this thing making so many LLM calls?* The agent works. It gets to the answer. But it gets there by trying something, looking at what came back, trying something else, and repeating until it lands. There's no data fabric under it, nothing that tells it where the answer lives, so it finds out the expensive way, one call at a time.

The second one is on my own screen. I'll ask a coding agent to make a change in the large codebase I've been working in lately, and then I watch it read. One file, then another, then a grep, then three more files, then a grep for something it saw in one of those files. Fifty-something read calls later it makes the edit, and the edit is often right. But fifty reads is not how I'd find that file. I'd go to the folder I know owns that behaviour and open the one file that does it.

Neither of these is a model problem. Both models are perfectly capable. They're just being asked to find their way around a building nobody gave them a map of.

---

## The library

Think about how a library actually works. Millions of books, and nobody finds anything by walking the shelves front to back. You go to the catalogue. The catalogue tells you the section. The section tells you the row. The row has a call number, and the call number is on the spine of exactly one book.

A good librarian is fast, but not because they read faster than you. They're fast because the building is organized and they know the organization. The structure is the expertise.

What we hand most LLMs today is the building, without the catalogue. Here's every file in the repo, here's a search tool. Here's a vector store, write whatever query you think will work. Good luck. And the model, being helpful, does what anyone would do in a library with no catalogue: it wanders. It pulls books off shelves, skims them, puts them back, and tries the next aisle.

---

## Two versions of the same problem

**In a codebase**, wandering looks like exploration. A coding agent has no memory of your repo between sessions, so every task starts cold. Its search tools return *matches*, not *meaning*: grep can find every file that mentions `invoice`, but it can't tell you which one *owns* invoice generation. So the agent reads until it builds that understanding for itself, and then the session ends and the understanding goes with it.

**In a knowledge base**, wandering looks like query rewriting. An agent connected to a database writes its own queries. The user says "Monza," the documents say "Italian Grand Prix," and the first query comes back thin. So the model rephrases, gets different thin results, and rephrases again. Each round is another call, and when it finally gives up it doesn't say "I couldn't find it." It answers from whatever it has, which is how retrieval problems turn into hallucinations.

Different tools, same failure: navigation by trial and error.

---

## What wandering costs

It's tempting to treat this as a cost line item, and it is one. More calls means more tokens, more latency and a bigger bill. But the costs I care more about are the ones that don't show up on the invoice.

**Context fills with the wrong material.** Every file the agent read and didn't need is still sitting in its context, competing with the one it did need. I wrote about this in [the working memory post](/writing/2026-06-06-agents-dont-have-working-memory): the model can technically see everything in the window, and that's exactly the problem.

**Results stop being repeatable.** Two runs of the same task take two different paths through the repo or the database. Sometimes both arrive. Sometimes one doesn't, and you can't tell in advance which run you're going to get.

**Weak retrieval gets filled in.** A model that searched four times and found nothing solid doesn't stop. It writes a fluent answer anyway. The more wandering it took to get there, the more likely that answer is stitched together from the wrong shelves.

---

## Tell it where to go

The fix isn't a smarter model or a bigger context window. It's the same fix the library came up with: put the navigation knowledge *outside* the reader.

That can take different forms depending on where the agent is working. In a codebase, it's a short map in every folder that says what each file is responsible for, so the agent reads the map instead of the files. In a knowledge base, it's purpose-built tools that already know how to build the right query, so the model only has to say *what* it wants, not work out *how* to find it.

Either way, the model does the part it's good at, reasoning over the right material, and stops doing the part it's bad at, which is searching exhaustively without any memory of where it's already looked. It's the same argument I made in ["How much do you really need an LLM?"](/writing/2026-08-29-do-you-really-need-an-llm): let the model do the 10–20% of the job it's actually the right tool for, and engineer the rest.

---

## What's coming

This is the first of three posts. The next two show this with real numbers.

- **[Part 2: Codebase navigation](/writing/2026-12-07-a-card-catalogue-for-your-codebase).** A 100k+ line Node.js/TypeScript repo, a single root `AGENTS.md` versus small per-folder `AGENTS.md` files that map what lives where, and what that does to the number of calls it takes to land a change.
- **Part 3: Knowledge base navigation** *(coming soon).* An F1 race-debrief agent in watsonx Orchestrate backed by AstraDB, letting the LLM figure out its own lookups versus giving it tools that already know the address, measured with Orchestrate's evaluation framework.

---

## The short version

Don't let your LLM aimlessly walk around the library. Tell it which section and which row it needs to go to.
