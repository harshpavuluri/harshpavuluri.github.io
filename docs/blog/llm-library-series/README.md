# Series: How I help my LLMs navigate the library

Working folder for a three-part series. Drafts live here (not in `src/posts/`)
because every `.mdx` in `src/posts/` is published as soon as it reaches `main`.
When a part is ready, move it to `src/posts/YYYY-MM-DD-<slug>.mdx`.

## Thesis

When we build with LLMs, we usually let the model search until it finds what it
needs: scan the codebase file by file, or query the vector store over and over.
That works, but it's slow, expensive and error-prone. Every extra lookup is an
extra LLM call, and every bad lookup is a chance to answer from the wrong
material. The fix is the one libraries worked out long ago: give the reader a
catalogue, so it goes to the right shelf the first time.

## Parts

| # | File | Working title | Status |
|---|------|---------------|--------|
| 1 | `01-overview.md` | How I help my LLMs navigate the library | **Published 2026-12-03** as `src/posts/2026-12-03-how-i-help-my-llms-navigate-the-library.mdx` (edit that file from now on) |
| 2 | `02-codebase-navigation.md` | A card catalogue for your codebase | Draft, needs experiment data (`[DATA]`) |
| 3 | `03-knowledge-base-navigation.md` | Stop letting your agent guess the query | Draft, needs experiment data (`[DATA]`) |

## Shared conventions (match existing posts)

- Frontmatter: `title`, `date`, `description`, `tags`, `featured`, `readTime`
- First-person, opinionated, sections split by `---`
- Suggested tags: `agentic-ai`, `context`, `architecture`, plus `developer-tools` (part 2)
  and `rag` / `watsonx` (part 3)
- Custom visuals can go in `src/components/visualizations/` and be imported into the MDX
  (see `ArchitectureDiagram` in the working-memory post)

## Measuring the claims (parts 2 and 3)

Both demo parts claim fewer LLM calls and better results, so each needs a
before/after table that uses the same task set:

| Metric | Baseline (let it search) | Guided (catalogue / tools) |
|--------|--------------------------|----------------------------|
| LLM calls / turns per task | | |
| Tool calls (reads, greps, queries) | | |
| Tokens in / out | | |
| Wall-clock time | | |
| Task success / answer correctness | | |

Run each task several times (LLM runs vary) and report the median plus the range.

### Part 2: runbook

Total effort: 4 tasks x 2 setups x 3 runs = 24 sessions. If that's too much, 2 tasks
(1 fix, 1 feature) x 2 setups x 2 runs = 8 sessions is enough to show the size of the effect,
as long as the post says how small the sample is.

1. **Pick the tasks.** Take the next 4 real items off your backlog: 2 small fixes, 2 features
   that touch more than one folder. Write each prompt down once and paste exactly the same text every run.
2. **Make the two setups.** In a scratch worktree, from the same commit:
   - `root-only`: delete every `AGENTS.md` except the root one (`find . -name AGENTS.md -not -path ./AGENTS.md -delete`)
   - `per-folder`: leave them all in place
   Reset the worktree (`git checkout . && git clean -fd`) between runs so each run starts from the same code.
3. **Run.** A fresh Claude Code session per run, same pipeline (Opus plan, Sonnet/Haiku implement,
   Opus review). Alternate setups (A, B, A, B...) rather than doing all of one first.
   Note the session id and whether the result was correct (tests pass, you'd merge it).
4. **Count.** Session files are in `~/.claude/projects/<project>/`. Subagent transcripts
   (the Sonnet/Haiku implementers) are picked up automatically.

```bash
node docs/blog/llm-library-series/tools/count-claude-code-session.mjs --csv --label root-only <session files...> > root-only.csv
node docs/blog/llm-library-series/tools/count-claude-code-session.mjs --csv --label per-folder <session files...> > per-folder.csv
```

   Without `--csv` it also breaks each session down per model (planner vs implementer vs reviewer).
5. Send me the CSVs (and the correct/incorrect notes) and I'll write the results section and a chart.

**Shortcut, if you have history:** if you added the per-folder files partway through the project,
your existing sessions from before and after that date are already a comparison. Less controlled
(the tasks differ), but real. Run the script over both sets and compare averages per task size.

### Part 3: what to capture from Orchestrate

- Same question set for both setups, including the same race asked several ways
  ("Monza", "Italian GP", "HAM at Monza") and races that aren't cached yet.
- From the evaluation framework: the metrics you report, LLM calls and tool calls per question,
  latency, and any answers flagged as unfaithful or wrong.
- One full trace from each setup for the same question, to show side by side.

## Publishing order

Decided: part 1 first, with parts 2 and 3 marked "coming soon".

1. ~~Publish part 1~~ Done: `src/posts/2026-12-03-how-i-help-my-llms-navigate-the-library.mdx`.
2. When parts 2 and 3 go out, replace the `TBD-part-N-slug` links and turn the
   "coming soon" items in part 1 into links.

Project in part 2 stays anonymous. The code in part 3 is fine to share.
