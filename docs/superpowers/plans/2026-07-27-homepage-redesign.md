---
# Homepage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Rewrite `src/pages/Home.jsx` into an editorial homepage (serif-italic display hero, bold uppercase grotesk headers, mono micro-labels, a scrolling marquee, an index-style writing list, a two-card projects gallery, and ambient graph backgrounds) driven by the site's real blog + project data.
**Architecture:** One page-only rewrite plus two small additive shared-file changes. `Home.jsx` composes existing components (`AmbientGraph`, `Magnetic`, `ScrollReveal`, `SpotlightCard`, `GraphPanel`, `NodeDivider`) and real data (`getAllPosts`, `projects`, `socialLinks`) with new Tailwind v4 font utilities scoped to this page only. `index.html` loads three Google Font families; `src/index.css` adds three uniquely-named `@theme` font tokens plus a marquee keyframe (and extends the existing reduced-motion block). No new components, routes, or global type changes.
**Tech Stack:** React 19, Vite 7, Tailwind CSS v4 (`@theme` tokens → auto `font-*` utilities), Framer Motion, react-router-dom 7, Vitest 4 (existing unit suites only).
---

## Context & ground rules (read before starting)

- **Scope is three files:** `index.html`, `src/index.css`, `src/pages/Home.jsx`. Do **not** edit any component, data file, `src/lib/posts.js`, `src/hooks/useTheme.jsx`, `src/App.jsx`, `src/sections/Footer.jsx`, or any other page.
- **No new component files, no new routes.**
- **This is a static content-page rewrite. TDD does not apply** — there is no visual-regression suite and no test file targets `Home.jsx` (verified: `grep -l Home src/**/*.test.{js,jsx}` returns nothing). Do **not** invent a fake automated test for the layout/markup/copy. Verification is: (a) `npm run build` (fast automated sanity check for imports / missing assets / JSX errors), (b) `npm test` to confirm existing unrelated suites still pass, and (c) the manual browser checklist in Task 4, which **must actually be driven in a browser** — not merely claimed.
- **Real data confirmed by reading the source files:**
  - Two posts exist (`src/posts/*.mdx`), both with frontmatter `title`, `date`, `tags`, `featured`, `readTime`. `getAllPosts()` returns them sorted newest-first, each shaped `{ slug, Component, ...frontmatter }`.
    - `2026-06-06-agents-dont-have-working-memory` — title `Agents don't have working memory. Here's how I think we fix that.`, tags `[agentic-ai, knowledge-graphs, context, architecture]`, date `2026-06-06` → sorts **first**.
    - `2026-06-04-documents-are-already-a-graph` — title `Your documents are already a graph. You just can't see the edges.`, tags `[knowledge-graphs, agentic-ai, mcp, ibm, enterprise]`, date `2026-06-04` → sorts **second**.
    - NOTE: `getAllPosts()` sorts by date descending, so the writing index renders the **working-memory** post as `01` and the **documents-are-a-graph** post as `02` (the reverse of the spec's illustrative §4 example, which listed them in filename order). Index numbers are positional (`String(i+1).padStart(2,'0')`), so this is correct and self-consistent — do not hardcode.
  - `projects` (`src/data/projects.js`) — `projects[0]` = `Rainbow Six Siege Analysis` (image `/images/bg-car-engine.JPG`, link `https://github.com/harshpavuluri/r6analysisproject`, tags `['Python','ML','API']`); `projects[1]` = `Classification Using Graph Convolution` (image `/images/bg-board-table.JPG`, link `https://github.com/harshpavuluri/pygcn`, tags `['PyTorch','Graph Neural Networks']`). Both image files exist in `public/images/` (verified) and both `link`s are real. `projects[2]` has `link: null` and is intentionally excluded.
  - `socialLinks` (`src/data/socialLinks.js`) contains `{ name: 'GitHub', url: 'https://github.com/harshpavuluri' }` — the secondary hero CTA derives its href from this entry.
- **Component contracts confirmed:**
  - `AmbientGraph` — default export, no props, renders `absolute inset-0 z-0 ... opacity-[0.13]` aria-hidden SVG. Must be the first child of a `relative overflow-hidden` wrapper.
  - `Magnetic` — default export `{ children, strength?, className? }`, no-ops under reduced motion.
  - `ScrollReveal` — default export `{ children, variant='fadeUp', delay, className }`; `className` is applied to the motion wrapper, so grid/border classes can live on it.
  - `SpotlightCard` — default export `{ as: Tag='div', className, children, ...rest }`; prepends `spotlight-card ` to `className` and spreads `...rest` onto the element (so `as="a"` + `href`/`target`/`rel` works).
  - `GraphPanel` — default export, no props; root is `h-full flex flex-col`; has its own fullscreen expand + ESC handling.
  - `NodeDivider` — default export `{ className }`, aria-hidden.
- **Do not import `StatusBar` or `personalInfo` in the new `Home.jsx`** — the redesigned hero drops the live stat line (it remains sitewide in the global `Footer`), and the facts strip uses final literal copy. Leaving either import in place would trip `eslint` no-unused-vars.

---

## Task 1: Font + CSS prep (`index.html` + `src/index.css`)

Adds the three Google Font families and the Tailwind font tokens + marquee animation the `Home.jsx` rewrite (Task 2) depends on. Doing this first means Task 2 can assume `font-display`, `font-grotesk`, `font-mono-ui`, and `.hp-marquee` all exist.

### 1a. `index.html` — add the combined Google Fonts link

- [ ] In `E:\Documents\Github\harshpavuluri.github.io\index.html`, add one `<link>` immediately after the existing Inter stylesheet link (line 14). The `preconnect` links on lines 12–13 already cover these hosts.

Replace:
```html
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
```
with:
```html
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

### 1b. `src/index.css` — add three new `@theme` font tokens

- [ ] In `E:\Documents\Github\harshpavuluri.github.io\src\index.css`, add three uniquely-named tokens at the end of the existing `@theme { … }` block (do **not** touch `--font-heading` / `--font-body` or any Tailwind default). Tailwind v4 auto-generates `font-display`, `font-grotesk`, `font-mono-ui` utilities from these.

Replace:
```css
  --font-heading: 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;
}
```
with:
```css
  --font-heading: 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-display: 'Instrument Serif', serif;   /* → utility: font-display */
  --font-grotesk: 'Archivo', sans-serif;       /* → utility: font-grotesk */
  --font-mono-ui: 'JetBrains Mono', monospace; /* → utility: font-mono-ui */
}
```

### 1c. `src/index.css` — add the marquee animation and extend the reduced-motion block

- [ ] In the same file, add the `.hp-marquee` rule + keyframe **and** add `.hp-marquee` to the existing `prefers-reduced-motion` block in one edit. Do **not** add a blink keyframe — the hero cursor reuses the existing `.cursor-blink` / `@keyframes blink` already present (lines 105–112).

Replace:
```css
@media (prefers-reduced-motion: reduce) {
  .status-dot,
  .cursor-blink,
  .ambient-float,
  .ambient-float-slow {
    animation: none;
  }
}
```
with:
```css
/* Home hero marquee — continuous horizontal scroll (see Home.jsx) */
.hp-marquee {
  animation: hp-marquee 38s linear infinite;
}

@keyframes hp-marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

@media (prefers-reduced-motion: reduce) {
  .status-dot,
  .cursor-blink,
  .ambient-float,
  .ambient-float-slow,
  .hp-marquee {
    animation: none;
  }
}
```

### 1d. Verify prep compiles and commit

- [ ] Run the build to confirm the CSS/HTML changes are valid:
```bash
npm run build
```
Expected: build completes with a `✓ built in <n>s` line and a `dist/` output summary; **no** CSS parse error and **no** unresolved-import error. (Home.jsx is unchanged at this point, so this only proves the font/CSS prep is well-formed.)

- [ ] Commit the prep:
```bash
git add index.html src/index.css
git commit -m "feat: add editorial display fonts and marquee CSS for homepage redesign"
```
Expected: one commit created touching exactly `index.html` and `src/index.css`.

---

## Task 2: Rewrite `src/pages/Home.jsx`

Full-file replacement. This is a single cohesive content page — write the entire file exactly as below. It implements spec §1 (Hero) → §7 (Closing teaser) in order, uses only the new `font-display` / `font-grotesk` / `font-mono-ui` utilities (added in Task 1) for the editorial type, and reuses existing components/data with no edits to them.

- [ ] Overwrite `E:\Documents\Github\harshpavuluri.github.io\src\pages\Home.jsx` with exactly:

```jsx
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import AmbientGraph from '../components/AmbientGraph'
import Magnetic from '../components/Magnetic'
import ScrollReveal from '../components/ScrollReveal'
import SpotlightCard from '../components/SpotlightCard'
import GraphPanel from '../components/GraphPanel'
import NodeDivider from '../components/NodeDivider'
import { getAllPosts } from '../lib/posts'
import { projects } from '../data/projects'
import { socialLinks } from '../data/socialLinks'

const heroTags = ['Agentic AI', 'Knowledge Graphs', 'Working Memory', 'MCP', 'Enterprise Data']

const facts = [
  { label: 'Based in', value: 'Austin, TX' },
  { label: 'Role', value: 'Data Engineer, IBM' },
  { label: 'Writing on', value: 'Agentic Systems' },
  { label: 'Essays', value: '02 & counting' },
]

const marqueePhrases = [
  'Knowledge Graphs',
  'Working Memory',
  'Agentic Systems',
  'Enterprise Data',
  'MCP Servers',
]

// Duplicated 2x back-to-back so the .hp-marquee -50% translate loops seamlessly.
// Style alternates by position within the 5-phrase set so both halves are identical.
function MarqueeGroup({ groupKey }) {
  return (
    <>
      {marqueePhrases.map((phrase, i) => (
        <span key={`${groupKey}-${i}`} className="inline-flex items-center">
          <span
            className={
              i % 2 === 0
                ? 'font-display italic text-2xl text-text-primary'
                : 'font-grotesk font-bold uppercase text-xl text-text-primary'
            }
          >
            {phrase}
          </span>
          <span className="text-primary mx-6">✳</span>
        </span>
      ))}
    </>
  )
}

function formatMonthYear(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function Home() {
  const posts = getAllPosts()
  const featuredProjects = projects.slice(0, 2)
  const githubUrl = socialLinks.find(s => s.name === 'GitHub')?.url ?? 'https://github.com/harshpavuluri'

  return (
    <div>
      {/* 1. Hero */}
      <section className="relative overflow-hidden pt-28 pb-16 md:pt-32 md:pb-24">
        <AmbientGraph />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
            {/* Left column: text */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <p className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
                Data Engineer — IBM Data &amp; AI<span className="cursor-blink">▌</span>
              </p>
              <h1 className="mt-5 leading-[0.92] tracking-[-0.02em] text-text-primary">
                <span className="block font-display italic text-[clamp(52px,8.2vw,116px)]">Agentic</span>
                <span className="block font-grotesk font-bold uppercase text-[clamp(44px,6.6vw,94px)]">Systems</span>
                <span className="block font-display italic text-[clamp(52px,8.2vw,116px)]">that</span>
                <span className="block font-grotesk font-bold uppercase text-[clamp(44px,6.6vw,94px)]">Remember</span>
              </h1>
              <p className="max-w-[44ch] text-text-muted mt-6 text-base leading-relaxed">
                Data engineer at IBM Data &amp; AI. I write about knowledge graphs, working memory, and the
                architecture of agents that don&apos;t start from zero every session.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {heroTags.map(tag => (
                  <span
                    key={tag}
                    className="font-mono-ui text-[11px] px-3 py-1 rounded-full border border-border text-text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Magnetic>
                  <Link
                    to="/writing"
                    className="border border-primary/40 text-primary rounded-full px-5 py-2 font-mono-ui text-sm hover:bg-primary/10 transition-colors"
                  >
                    Read the writing →
                  </Link>
                </Magnetic>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-border text-text-muted rounded-full px-5 py-2 font-mono-ui text-sm hover:text-primary hover:border-primary/40 transition-colors"
                >
                  GitHub ↗
                </a>
              </div>
            </motion.div>

            {/* Right column: hero visual (live site graph) */}
            <div className="mt-10 md:mt-0">
              <div className="border border-border rounded-xl bg-bg-card overflow-hidden min-h-[380px] flex flex-col">
                <GraphPanel />
              </div>
              <div className="mt-2 flex justify-between font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
                <span>fig. 01</span>
                <span>site graph</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Facts strip */}
      <section className="border-y border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {facts.map((fact, i) => (
              <div
                key={fact.label}
                className={`py-5 md:py-6 ${i > 0 ? 'md:border-l md:border-border md:pl-6' : ''}`}
              >
                <p className="font-mono-ui text-[10px] tracking-widest uppercase text-text-muted">
                  {fact.label}
                </p>
                <p className="font-mono-ui text-sm uppercase text-text-primary mt-1">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Marquee strip (decorative, duplicated text) */}
      <section className="border-b border-border overflow-hidden py-4" aria-hidden="true">
        <div className="inline-flex whitespace-nowrap items-center hp-marquee">
          <MarqueeGroup groupKey="a" />
          <MarqueeGroup groupKey="b" />
        </div>
      </section>

      {/* 4. Writing index */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display italic text-4xl text-text-primary">Selected writing</h2>
          <span className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
            ./writing — 02 essays
          </span>
        </div>
        <ScrollReveal className="mt-8 border-t border-border">
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              to={`/writing/${post.slug}`}
              className="grid grid-cols-[40px_1fr] md:grid-cols-[56px_1.6fr_1.5fr_130px] items-baseline gap-4 md:gap-5 py-6 border-b border-border transition-colors hover:bg-bg-card"
            >
              <span className="font-mono-ui text-text-muted">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <span className="block font-display text-2xl md:text-3xl text-text-primary">{post.title}</span>
                <span className="md:hidden block mt-1 font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                  {post.tags.join(' · ')} — {formatMonthYear(post.date)}
                </span>
              </div>
              <span className="hidden md:block font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                {post.tags.join(' · ')}
              </span>
              <span className="hidden md:block font-mono-ui text-[11px] uppercase tracking-wide text-text-muted text-right">
                {formatMonthYear(post.date)}
              </span>
            </Link>
          ))}
        </ScrollReveal>
      </section>

      {/* 5. Divider */}
      <NodeDivider className="max-w-5xl mx-auto my-4 md:my-8" />

      {/* 6. Featured projects gallery */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display italic text-4xl text-text-primary">Selected work</h2>
          <span className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
            ./work — 02 projects
          </span>
        </div>
        <ScrollReveal className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredProjects.map(project => (
            <SpotlightCard
              as="a"
              key={project.title}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block border border-border rounded-xl bg-bg-card overflow-hidden hover:border-primary/40 transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 p-5">
                <span className="font-display text-2xl text-text-primary">{project.title}</span>
                <span className="font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                  {project.tags.slice(0, 2).join(' · ')}
                </span>
              </div>
            </SpotlightCard>
          ))}
        </ScrollReveal>
      </section>

      {/* 7. Closing teaser */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <AmbientGraph />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-8 items-end">
            <h2 className="font-display text-4xl md:text-6xl text-text-primary leading-tight">
              Beyond the<br />
              <em className="italic">essays.</em>
            </h2>
            <div>
              <p className="text-text-muted">
                A running log of experiments in graphs, memory, and machine learning — the projects behind the
                writing.
              </p>
              <Link
                to="/portfolio"
                className="inline-block mt-4 font-mono-ui text-sm text-primary border-b border-primary/40 hover:border-primary transition-colors"
              >
                ./portfolio →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
```

### 2a. Verify the rewrite builds and lints, then commit

- [ ] Build (catches import errors, missing image assets, JSX syntax errors):
```bash
npm run build
```
Expected: `✓ built in <n>s` with a `dist/` asset summary and **no** errors. In particular, no "failed to resolve import" for `../components/Magnetic`, `../components/ScrollReveal`, `../data/projects`, or `../data/socialLinks`, and no unresolved `/images/bg-car-engine.JPG` / `/images/bg-board-table.JPG`.

- [ ] Lint the changed file (the project's flat ESLint config flags unused imports/vars):
```bash
npm run lint
```
Expected: no new errors for `src/pages/Home.jsx` (confirms no leftover unused `StatusBar` / `personalInfo` import). If `npm run lint` reports pre-existing warnings elsewhere in the repo, confirm none originate from `src/pages/Home.jsx`.

- [ ] Commit the rewrite:
```bash
git add src/pages/Home.jsx
git commit -m "feat: editorial homepage redesign"
```
Expected: one commit touching exactly `src/pages/Home.jsx`.

---

## Task 3: Automated regression check (existing unit suites)

The redesign touches no tested module, but run the suite to prove nothing regressed (e.g. `posts.js` behavior the index relies on, `siteGraph`/`siteStats` used by `GraphPanel`).

- [ ] Run the full Vitest suite:
```bash
npm test
```
Expected: all existing suites pass — `src/hooks/useTheme.test.js`, `src/components/visualizations/KnowledgeGraph.test.jsx`, `src/components/CommandPalette.test.jsx`, `src/lib/posts.test.js`, `src/lib/siteGraph.test.js`, `src/lib/siteStats.test.js`, `src/lib/views.test.js`. Output ends with a green `Test Files … passed` / `Tests … passed` summary and a non-error exit. There is **no** test file for `Home.jsx` — do not add one; a static content/markup rewrite has no meaningful unit assertion, and the spec (§10) verifies it manually in a browser.

---

## Task 4: Manual browser verification (spec §10) — must be driven in a real browser

There is no visual-regression tooling in this repo. This checklist MUST be executed against the running dev server in an actual browser (or the built preview). Do not mark items complete from reading the code.

- [ ] Start the dev server:
```bash
npm run dev
```
Expected: Vite prints a `Local: http://localhost:5173/` (or similar) URL. Open it and navigate to `/`.

Then confirm each spec §10 item:

- [ ] **1. No duplicated chrome:** exactly one top nav (global `Navbar`) and one footer (global `Footer`); `Home` renders body content only (no header/footer/toggle inside it). Footer still shows the live status line + social links.
- [ ] **2. Fonts loaded / scoped:** hero H1 lines 1 & 3 ("Agentic", "that") render in **Instrument Serif italic**; lines 2 & 4 ("SYSTEMS", "REMEMBER") in **Archivo bold uppercase**; all micro-labels / pills / index numbers / dates in **JetBrains Mono**. DevTools → Network → filter "font" shows Archivo, Instrument Serif, JetBrains Mono requested, with no fallback flash. Spot-check one other page (e.g. `/about`) to confirm the new fonts did **not** leak — it stays Inter.
- [ ] **3. Theme toggle:** use the navbar toggle to switch dark ↔ light. Hero, facts strip, marquee, index rows, gallery cards, and both `AmbientGraph` backgrounds all use theme tokens (readable text, visible `border-border`, primary accent = cyan in dark / amber in light). No hard-coded dark-only colors.
- [ ] **4. Responsive:** at ~1280px the hero is two columns and the facts strip is 4-across; at ~768px nothing overflows horizontally; at ~375px the hero stacks (text, then graph panel below with `mt-10`), the facts strip is 2×2, and index rows collapse to the 2-line mobile layout (title + a mono `tags — date` line) with no horizontal scroll. The marquee clips at the viewport edge (no page-level horizontal scrollbar).
- [ ] **5. Marquee:** scrolls continuously and loops **seamlessly** — watch the wrap point; there should be no visible jump (guaranteed by the identical duplicated `MarqueeGroup` + `-50%` translate).
- [ ] **6. Reduced motion:** DevTools → Rendering → "Emulate CSS prefers-reduced-motion: reduce" (or OS setting), reload `/`. The ambient graph drift, marquee scroll, and cursor blink are all static; the hero and scroll-revealed content are still fully visible (one-shot fades settle to their final state; `Magnetic` no-ops).
- [ ] **7. Links resolve:** primary CTA → `/writing`; each index row → its `/writing/{slug}` post; each gallery card opens the correct GitHub repo in a new tab (r6analysisproject, pygcn); teaser link → `/portfolio`; secondary hero CTA → `https://github.com/harshpavuluri` in a new tab. No 404s, no `href="#"`.
- [ ] **8. GraphPanel:** renders inside the hero frame; its `expand ↗` opens the fullscreen overlay and ESC / the close control dismisses it.
- [ ] **9. Keyboard:** Tab through the page; every CTA, index row, gallery card anchor, and the teaser link shows the focus-visible outline (global `:focus-visible` cyan/amber ring) in a sensible order.
- [ ] **10. Content correctness:** search the rendered page — no "Rutgers", "Resume", "Lead Engineer", or "NYC" strings present. Facts strip shows Austin, TX / Data Engineer, IBM. Hero reads "Agentic SYSTEMS that REMEMBER". Writing index shows two rows numbered `01`/`02`; gallery shows the two real projects with their images.

- [ ] Stop the dev server when finished.

---

## Spec coverage map (§ → task)

- §1 Hero (AmbientGraph bg, motion entrance, two-column grid, mono micro-label + blink, 4-line H1, tagline, 5 pills, Magnetic primary CTA + GitHub secondary, GraphPanel frame + caption) → Task 2 (Hero block); fonts/CSS it depends on → Task 1.
- §2 Facts strip (border-y band, 2×2 / 4-across, dividers, two mono lines) → Task 2 (Facts strip block).
- §3 Marquee (border-b, overflow-hidden, `.hp-marquee` track duplicated 2×, alternating display/grotesk, primary ✳, aria-hidden) → Task 2 (Marquee block) + Task 1c (`.hp-marquee` keyframe).
- §4 Writing index (header row, `ScrollReveal` list from `getAllPosts()`, index/title/tags/date columns, mobile 2-line collapse) → Task 2 (Writing index block).
- §5 Divider (`NodeDivider`) → Task 2 (Divider).
- §6 Projects gallery (`ScrollReveal` grid, two real projects, `SpotlightCard as="a"`, image + title + tag line) → Task 2 (Gallery block).
- §7 Closing teaser (second `AmbientGraph`, two-column, `Beyond the essays.`, `/portfolio` link) → Task 2 (Teaser block).
- §8 Tokens & fonts (8a fonts link → Task 1a; 8b `@theme` tokens → Task 1b; 8c marquee CSS → Task 1c; 8d reuse `.cursor-blink`, no new blink → Task 1c note + Task 2 hero markup; 8e extend reduced-motion → Task 1c).
- §9 Accessibility (single H1 + `<h2>` sections, reduced motion, focus-visible, aria-hidden decorative, image alt/lazy, theme-token contrast) → satisfied by Task 2 markup; verified in Task 4 (items 6, 9, 3).
- §10 Manual verification → Task 4 (plus `npm run build` in Tasks 1d/2a and `npm test` in Task 3).
- §11 Implementation checklist → Task 1 (steps 1–2), Task 2 (step 3), Tasks 3–4 (step 4).

## Disposition of legacy Home components (per spec)

- `StatusBar` — **removed** from `Home.jsx` (no longer imported); still used by the global `Footer`, untouched.
- `GraphPanel` — **kept**, relocated into the hero right-column frame.
- `NodeDivider` — **kept**, used once between the writing index and the gallery.
