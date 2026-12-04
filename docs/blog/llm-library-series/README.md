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
| 2 | `02-codebase-navigation.md` | A card catalogue for your codebase | Draft with IBM Bob session stats; optional controlled replay |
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

### Part 2: IBM Bob session stats

**Used in the post (like-for-like):** A's requests after the redesign (7 requests: dashboard tweak,
two failed runs, CP4D auth error, merge) vs B's auth work (first 6 requests).

| | A after redesign | B auth work |
|---|---|---|
| Requests | 7 | 6 |
| Edits | 9 | 8 |
| Distinct files read | 16 | 15 |
| Model turns | 81 | 42 (-48%) |
| Navigation calls | 66 | 50 (-24%) |
| read_file calls / file | 30 / 16 = 1.9 | 21 / 15 = 1.4 |

Left out: A's Carbon redesign (no counterpart), B's config cleanup (shell moves/deletes, 1 file read)
and B's redeploy questions. Whole-session totals below are for reference only.


Source: two exported Bob conversations (not committed). Parsed with `tools/bob-transcript-stats.py`:

```bash
python3 docs/blog/llm-library-series/tools/bob-transcript-stats.py <exported-conversation.md> [...]
```

- A, root `AGENTS.md` only (2026-11-25): Carbon UI redesign, then run-failure fixes and a merge
- B, per-folder `AGENTS.md` (2026-12-01): auth simplification across runner and cloud workers, config folder reorg, redeploy

| | A: root only | B: per-folder |
|---|---|---|
| User requests (excluding "continue") | 8 | 12 |
| "continue" prompts | 11 | 3 |
| Model turns | 389 | 103 |
| Tool calls | 566 | 126 |
| Navigation (read_file, grep, list_files, read-only shell) | 289 | 82 |
| Edits (apply_diff, write_file, insert/replace) | 60 | 11 |
| Browser (chrome-devtools) | 142 | 0 |
| Other shell (build, test, git, moves) | 68 | 31 |
| read_file calls / distinct files | 144 / 41 (3.5 per file) | 23 / 17 (1.4 per file) |
| Most-read file | 22 | 3 |
| Context summaries | 11 | 3 |

Caveats, and why the post doesn't lead with the raw totals:

- Different tasks. A is a large visual redesign with a screenshot-edit loop; B is backend and config work.
- Context summaries happen at the same rate in both (about 2.8 per 100 turns), so the drop from 11 to 3 is about session length, not the map.
- Navigation per edit is higher in B (7.5 vs 4.8), because the config reorg moved and deleted files with shell commands, which don't count as edits. Not a fair metric across these two tasks; left out of the post.
- Navigation before the first edit, per request: A = 18, 7, 6, 17; B = 3, 11, 8, 6, 3. Medians 12 vs 6, but the samples are tiny and the tasks differ. Left out of the post.

### Part 2: optional controlled replay (for a headline number)

Replay one request from session B at the commit it started from, in a fresh Bob session, twice:
once as-is and once with every `AGENTS.md` except the root deleted
(`find . -name AGENTS.md -not -path ./AGENTS.md -delete`). The auth simplification
(the first request in session B) is self-contained and a good candidate. Export both
conversations and run the stats script on them.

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
