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
| 1 | `01-overview.md` | How I help my LLMs navigate the library | Outline |
| 2 | `02-codebase-navigation.md` | A card catalogue for your codebase | Outline, needs experiment data |
| 3 | `03-knowledge-base-navigation.md` | Stop letting your agent guess the query | Outline, needs experiment data |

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

## Publishing order

1. Part 1 can go out first, as a teaser that links to "coming soon" parts 2 and 3,
   or all three can go out together. Decide before writing the links.
2. Once parts 2 and 3 are live, add cross-links in all three.
