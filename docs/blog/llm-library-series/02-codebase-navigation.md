---
title: "A card catalogue for your codebase"
date: TBD
description: "Coding agents spend most of their calls finding where to make a change. Small per-folder AGENTS.md files that map what lives where cut that search down. Here's the template, and what two real IBM Bob sessions showed."
tags: [agentic-ai, context, developer-tools, architecture]
featured: false
readTime: 9
---

<!-- DRAFT. Stats are from two IBM Bob sessions (see README.md). [DATA] marks the optional controlled replay. -->

In [part 1](/writing/2026-12-03-how-i-help-my-llms-navigate-the-library) I described watching a coding agent (IBM Bob, in my case) make fifty-something read calls in a large codebase before it made a single edit. This post is about what I did about it, and what it changed.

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

## What the transcripts show

I use IBM Bob for most of my work in this repo, and Bob keeps a full transcript of every session: every model turn and every tool call. So instead of a lab experiment, I went back to two real sessions from either side of the change:

- **Session A, root `AGENTS.md` only.** A redesign of the web UI onto IBM's Carbon design system, followed by a handful of fixes when the next test run failed. 8 requests from me.
- **Session B, with the per-folder files.** Simplifying authentication across the runner and the cloud workers, then reorganizing the configs folder, then redeploying. 12 requests from me.

I want to be upfront about what that comparison is. These are two different pieces of work, and the first one is bigger: a visual redesign means many rounds of editing a page, taking a screenshot and editing again, and Bob drove a browser 142 times in that session. So the raw totals mostly measure the size of the task. They're in the table for completeness, but they're not the result.

| | Session A: root only | Session B: per-folder |
|---|---|---|
| My requests | 8 | 12 |
| Model turns | 389 | 103 |
| Tool calls | 566 | 126 |
| Navigation calls (reads, searches, listings) | 289 | 82 |
| Browser actions | 142 | 0 |
| File reads | 144 reads of 41 files | 23 reads of 17 files |
| **Reads per file** | **3.5** | **1.4** |
| **Most-read file** | **22 times** | **3 times** |
| Times the context filled and was summarized | 11 | 3 |

The rows that do compare like with like are about how the agent moved around, not how much work it did.

**It stopped re-reading.** In session A, Bob read 41 files 144 times; one page component was opened 22 times. Some of that is natural, since you re-read a file you're actively redesigning. But a lot of it follows the context resets: every time the conversation filled up and was summarized (11 times), the agent lost what it had read and went back to the files to find its place again. In session B it read 17 files 23 times, and the most it opened any single file was 3.

**It found its way by the map instead of by reading.** When the context was summarized in session B, the summary Bob wrote for itself said things like "find it via `runner/src/AGENTS.md`." The map survived the reset even when the file contents didn't, so picking the thread back up cost a lookup, not a re-read.

[DATA: optional controlled replay — see below]

What these two sessions don't give me is a clean "X% fewer calls" number, because the tasks differ. For that you'd run the same request twice from the same commit, once with the folder files and once without. [If the replay is done, report it here: turns, navigation calls and time for the same task in both setups.]

---

## What this is, really

None of this is clever. It's documentation, written for a reader that has no memory and reads very fast. What changed is who it's for: I'm not writing it so a new hire can onboard in a week. I'm writing it so an agent can find the right file in its first two calls instead of its fiftieth.

In the library from part 1, the root `AGENTS.md` is the sign in the lobby that says which floor has which subject. The per-folder files are the signs at the end of each row. You need both, and the second one is the one that saves you the walk.

Next, in [part 3](/writing/TBD-part-3-slug), the same idea applied to an agent that isn't reading files at all, but querying a database.
