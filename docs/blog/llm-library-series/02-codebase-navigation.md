---
title: "A card catalogue for your codebase"
date: TBD
description: "Coding agents spend most of their calls finding where to make a change. Small per-folder AGENTS.md files that map what lives where cut that search down. Here's the template and the numbers."
tags: [agentic-ai, context, developer-tools, architecture]
featured: false
readTime: 9
---

<!-- DRAFT. [DATA] marks where measurements go. Fill in after running the experiment (see README.md). -->

In [part 1](/writing/2026-12-03-how-i-help-my-llms-navigate-the-library) I described watching a coding agent make fifty-something read calls in a large codebase before it made a single edit. This post is about what I did about it, and what it changed.

The repo is a Node.js/TypeScript project I've been working in lately: 100k+ lines across a backend server, a CLI, load engines, a persistence layer and a few test suites. Big enough that nobody, human or model, holds all of it in their head. Small enough that it's a normal, real-world codebase, not a monorepo stress test.

---

## Why coding agents wander

A coding agent starts every session knowing nothing about your repo. It has tools for finding things, like listing directories, grepping and reading files, but those tools return *matches*, not *meaning*. Grep can tell it which twelve files mention `runId`. It can't tell it which one of those twelve owns the run lifecycle and which eleven just pass the value along.

So the agent does the only thing it can: it reads until it understands. That's the fifty reads. And then the session ends, and the next task starts the reading over again.

The standard fix is a single `AGENTS.md` (or `CLAUDE.md`) at the root of the repo. I had one. It helps: it covers the conventions, the commands and the big picture. But in a repo this size, a root file runs into a wall. Either it stays short, and only says "the backend is in `runner/`," which is the part the agent could have figured out from a directory listing, or it tries to describe every file and grows into a document nobody, including the model, reads carefully.

---

## The pattern: a catalogue at every shelf

Instead of one big map, I put a small one in each folder that matters. Each file answers three questions for its own folder:

1. **What is this folder for?** One or two lines, including what it *doesn't* do.
2. **Where are things?** A table: path, what it is, and where to go for more detail. Subfolders link to their own `AGENTS.md`, so the agent follows the links down the tree instead of searching.
3. **What should I not read?** Generated output, logs, results and databases. These are large, they match every grep, and they're almost never what the agent needs.

Here's the template:

````md
# <folder> — <one-line role>

<What this folder contains, in 1–2 sentences. Any constraint that affects every file here,
e.g. module system, import style, framework.>
Repo-wide rules: [`../AGENTS.md`](../AGENTS.md).

## Where things are

| Path | What | Detail |
|---|---|---|
| [`src/`](src/AGENTS.md) | All source (<N> files) | task → file lookup in [`src/AGENTS.md`](src/AGENTS.md) |
| [`tests/`](tests/AGENTS.md) | <test types> | source → test table in [`tests/AGENTS.md`](tests/AGENTS.md) |
| [`scripts/`](scripts/AGENTS.md) | <what they are> | <e.g. not in CI> |
| `<config file>` | <what it configures> | <caveat, if any> |
| `package.json` | scripts: `<dev>`, `<build>`, `<test>` | |

## Runtime output directories (gitignored, can be large — do not read)

`<results>/`, `<logs>/`, `<artifacts>/`, <database files>.
Look here only when asked about a specific run.

## Common commands (from `<folder>/`)

```bash
<run command>
<type-check command>
<test command> [<single test file>]
```
````

Two levels down, the files get more specific. The `src/AGENTS.md` that the table links to isn't a list of files, it's a *task → file* lookup, because that's the question the agent is actually asking:

```md
# src — task → file

| If you need to… | Go to | Notes |
|---|---|---|
| add a CLI flag | `cli.ts` | flags are parsed here, then passed to `config/` |
| change how a run is persisted | `db/runs.ts` | the only file that writes the runs table |
| add a new load engine | `engines/` + register in `engines/index.ts` | copy `engines/http.ts` as a starting point |
| change a socket event | `server/events.ts` | event names are shared with the client — update both |
```

And `tests/AGENTS.md` maps source files to the tests that cover them, so once the agent has made a change it knows which tests to run instead of running everything or guessing.

The important part is the "Detail" column and the links. A good catalogue doesn't just list what's on this shelf, it tells you which shelf to go to next.

---

## Keeping it current

A stale map is worse than no map, because the agent trusts it. If `AGENTS.md` says the persistence logic is in `db/runs.ts` and someone moved it last week, the agent goes straight to the wrong file, confidently.

I don't keep these up to date by hand. It's part of my development flow: when the agent adds, moves, renames or changes the responsibility of a file, it updates the `AGENTS.md` for that folder in the same change. The root `AGENTS.md` says so directly:

```md
## Keeping the maps current
When you add, move, rename or delete a file, or change what a file is responsible for,
update the `AGENTS.md` in that folder (and its parent's table, if the folder's role changed)
in the same change.
```

The agent that benefits from the map maintains it. Because the update happens while the change is fresh in its context, it costs a few lines of output, not a separate documentation task.

---

## The experiment

I don't use a single agent for this work. My setup in Claude Code is a small pipeline: Opus plans the change, hands the implementation to Sonnet or Haiku depending on how big it is, and then Opus comes back to review and close it out. That matters here, because every stage of the pipeline starts cold and every stage has to find its way around the repo. The planner reads to understand the change, the implementer reads to find where to make it, and the reviewer reads to check it. Without a map, the same exploration happens three times.

It also means the map helps the cheaper models most. Opus can usually recover from a wrong turn. Haiku is fast and cheap precisely because it does less of that, so the quality of where it starts matters more.

- **Repo:** anonymized Node.js/TypeScript project, 100k+ lines. [DATA: file count, number of AGENTS.md files]
- **Agent:** Claude Code. Opus plans and reviews; Sonnet or Haiku implements, depending on the size of the change.
- **Baseline:** a single root `AGENTS.md` (the one the repo already had).
- **Guided:** the same root file plus per-folder `AGENTS.md` files as above.
- **Tasks:** [DATA: 2 single fixes and 2 larger features from my real backlog, each run on both setups]
- **Runs:** [DATA: 3 runs per task per setup, each in a fresh session]

For every run I counted LLM turns, tool calls (split into reads and searches, edits and shell commands), tokens, and the time from prompt to finished change, both for the whole pipeline and for each model in it. I also checked whether the change was correct: tests pass, and I'd merge it.

---

## Results

[DATA: table, medians across runs]

| Task | Setup | LLM turns | Read / search calls | Tokens | Time | Correct |
|---|---|---|---|---|---|---|
| Single fix | Root only | | | | | |
| Single fix | Per-folder | | | | | |
| Large feature | Root only | | | | | |
| Large feature | Per-folder | | | | | |

[DATA: same comparison split by stage — planner (Opus), implementer (Sonnet/Haiku), reviewer (Opus). Where did the reads drop most?]

[DATA: headline — e.g. "Read calls on the large features dropped from ~5X to ~Y."]

[DATA: anything surprising, e.g. a run where the agent ignored the map, or a task where the difference was negligible.]

---

## What this is, really

None of this is clever. It's documentation, written for a reader that has no memory and reads very fast. What changed is who it's for: I'm not writing it so a new hire can onboard in a week. I'm writing it so an agent can find the right file in its first two calls instead of its fiftieth.

In the library from part 1, the root `AGENTS.md` is the sign in the lobby that says which floor has which subject. The per-folder files are the signs at the end of each row. You need both, and the second one is the one that saves you the walk.

Next, in [part 3](/writing/TBD-part-3-slug), the same idea applied to an agent that isn't reading files at all, but querying a database.
