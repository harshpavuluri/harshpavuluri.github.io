---
title: "A card catalogue for your codebase"
date: TBD
description: "Coding agents spend most of their calls finding where to make a change. Small per-folder AGENTS.md files that map what lives where cut that search down. Here's the template, and what two real IBM Bob sessions showed."
tags: [agentic-ai, context, developer-tools, architecture]
featured: false
readTime: 9
---

<!-- DRAFT. Stats are from two IBM Bob sessions (see README.md). -->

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

I use IBM Bob for most of my work in this repo, and Bob keeps a full transcript of every session: every model turn and every tool call. So instead of setting up a lab experiment, I went back to two real sessions from either side of the change.

The first session, with only the root `AGENTS.md`, started as a full redesign of the web UI. That part I've left out of the comparison: it was a long loop of editing a page, screenshotting it and editing again, and there's nothing on the other side to compare it with. (It did produce my favourite number from this whole exercise, though: the agent opened one page component 22 times.) What I kept is what came after the redesign. A dashboard tweak, two test runs that failed, an authentication error and a merge: backend work in the runner, mostly debugging.

The second session, with the per-folder files, started with simplifying authentication across the runner and the cloud workers. Also backend work in the runner, also touching the auth code.

Those two stretches are about the same size:

| | Root `AGENTS.md` only | Per-folder `AGENTS.md` |
|---|---|---|
| My requests | 7 | 6 |
| Edits | 9 | 8 |
| Files the agent read | 16 | 15 |
| **Model turns** | **81** | **42** (48% fewer) |
| **Navigation calls** (reads, searches, listings) | **66** | **50** (24% fewer) |
| Reads per file | 1.9 | 1.4 |

Roughly the same amount of work, touching roughly the same number of files, in about half the model turns.

The navigation calls dropped less than the turns did, and I think that's the more interesting part. With the maps, Bob still searched. It just searched with purpose: it went to the folder that owned the behaviour, read the map, and opened the file it needed, often several in one turn. Without the maps, more of its turns were single steps of feeling its way around: read a file, look at what it imports, read the next one.

The other thing I noticed was what happened when the conversation got long. Bob summarizes its own context when it fills up, and the summary it wrote for itself in the second session said things like "find it via `runner/src/AGENTS.md`." The map survived the reset even when the file contents didn't, so getting back on track cost one lookup instead of a fresh round of reading.

To be clear about what this is: two real sessions, on different tasks, chosen because they're similar in size and kind. It's not a controlled experiment, and I wouldn't quote the 48% as a law. But it matches what I see every day, and it's the direction you'd expect if the agent is spending fewer turns finding things.

---

## What this is, really

None of this is clever. It's documentation, written for a reader that has no memory and reads very fast. What changed is who it's for: I'm not writing it so a new hire can onboard in a week. I'm writing it so an agent can find the right file in its first two calls instead of its fiftieth.

In the library from part 1, the root `AGENTS.md` is the sign in the lobby that says which floor has which subject. The per-folder files are the signs at the end of each row. You need both, and the second one is the one that saves you the walk.

I'm still testing this. Two sessions is a starting point, not a verdict, and I'm going to keep measuring as I go: running the same change with and without the maps, trying it on other repos, and finding out where the maps stop paying for themselves. If the numbers move, I'll update this post. And if you try it on your own codebase, I'd like to hear what you see.

Next, in [part 3](/writing/TBD-part-3-slug), the same idea applied to an agent that isn't reading files at all, but querying a database.
