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
| 1 | `01-overview.md` | How I help my LLMs navigate the library | Full draft, ready for review |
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

### Part 2: collecting numbers from Claude Code

Each Claude Code session is saved as a JSONL file under `~/.claude/projects/<project>/`.
Run every task in a fresh session, note which session file belongs to which run, then:

```bash
node docs/blog/llm-library-series/tools/count-claude-code-session.mjs ~/.claude/projects/<project>/<session-id>.jsonl
```

It prints LLM turns, tool calls (reads and searches, edits, Bash), tokens and wall-clock time.
If you use IBM Bob instead, take the same counts from its task history.

Setups to compare: (A) the root `AGENTS.md` only, and (B) the root plus per-folder `AGENTS.md` files.
An easy way to switch is two branches, or deleting the per-folder files in a worktree for A.

### Part 3: what to capture from Orchestrate

- Same question set for both setups, including the same race asked several ways
  ("Monza", "Italian GP", "HAM at Monza") and races that aren't cached yet.
- From the evaluation framework: the metrics you report, LLM calls and tool calls per question,
  latency, and any answers flagged as unfaithful or wrong.
- One full trace from each setup for the same question, to show side by side.

## Publishing order

Decided: part 1 first, with parts 2 and 3 marked "coming soon".

1. Publish part 1: move it to `src/posts/<date>-how-i-help-my-llms-navigate-the-library.mdx` and set `date`.
2. When parts 2 and 3 go out, replace the `TBD-part-N-slug` links and turn the
   "coming soon" items in part 1 into links.

Project in part 2 stays anonymous. The code in part 3 is fine to share.
