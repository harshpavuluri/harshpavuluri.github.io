# Homepage Redesign — Spec

**Date:** 2026-07-27
**Status:** Approved by user (Harsha Pavuluri). Clarifying round complete; all decisions below are final.
**Scope:** Rewrite `src/pages/Home.jsx` only, plus small additive changes to `src/index.css` and `index.html`. No other page's typography or layout changes. No new components. No new routes.

## Goal

Adopt the editorial visual identity of the design-sync homepage mockup (`Harsh Pavuluri - Portfolio Home.html`) — serif-italic display hero, bold uppercase grotesk headers, mono micro-labels, a scrolling marquee, an index-style list, and an ambient graph background — while swapping the mockup's fictional "portfolio work" content for the site's **real blog content** (featured essay + writing index) and **real projects**. The mockup's custom design-sync elements (`<x-import>`, `<sc-if>`, `<image-slot>`, `<node-lattice>`) and inline `style="…var(--…)"` attributes are translated into this codebase's existing React components and Tailwind utilities referencing the theme tokens in `src/index.css` (`bg-bg-card`, `text-primary`, `border-border`, etc.). No inline style attributes for theming.

## Non-goals / explicit exclusions

- **Do not** render any nav, header, theme toggle, motion toggle, or footer inside `Home.jsx`. The global `Navbar` (with its own theme toggle + command-palette trigger) and global `Footer` (with the sitewide status line + social links, see `src/App.jsx`, `src/sections/Footer.jsx`) already wrap every page. The mockup's `<header>` and `<footer>` are dropped entirely.
- **Do not** add any manual "motion toggle" UI. The only motion control is the existing `prefers-reduced-motion` media query in `src/index.css`. Out of scope.
- **Do not** repurpose the existing unused `--font-heading` token, and **do not** override the default Tailwind `--font-mono` / `--font-sans` tokens (that would change type sitewide). New fonts are added as **new, uniquely-named tokens** used only by `Home.jsx`.
- **Do not** invent broken links (e.g. a "Resume ↗" that points nowhere). Secondary CTAs point at real destinations only.
- **Do not** introduce fictional copy ("Rutgers '26", NYC coordinates, "Available Fall 2026"). All copy below is final and real.

## Component & data reuse (all exist today — reuse as-is, no edits)

- `AmbientGraph` (`src/components/AmbientGraph.jsx`) — decorative aria-hidden drifting SVG, no props. Used twice: hero background and closing-teaser background. It renders `absolute inset-0 opacity-[0.13]`; place it as the first child of a `relative overflow-hidden` section wrapper.
- `Magnetic` (`src/components/Magnetic.jsx`) — cursor-follow wrapper. Wraps the primary hero CTA only.
- `ScrollReveal` (`src/components/ScrollReveal.jsx`) — one-shot in-view fade. Wraps the writing-index list and the projects gallery.
- `SpotlightCard` (`src/components/SpotlightCard.jsx`) — cursor-glow card. Used for the two gallery cards.
- `GraphPanel` (`src/components/GraphPanel.jsx`) — live site-graph console card with fullscreen expand. **Relocated** into the hero right column (see §1).
- `getAllPosts`, `getFeatured`, `getRecent` (`src/lib/posts.js`) — drive the writing index.
- `personalInfo` (`src/data/personalInfo.js`), `projects` (`src/data/projects.js`), `socialLinks` (`src/data/socialLinks.js`).

## Disposition of the three legacy Home components (decided, with reasoning)

- **`StatusBar` — REMOVED from `Home.jsx`.** The hero's role is now carried by the mono micro-label + the 4-column facts strip (§2). The live stat line (`● online · N nodes · N edges · N essays · updated … · N views`) still appears **sitewide** via the global `Footer` (`StatusBar variant="footer"`), so nothing is lost. Keeping a second `StatusBar variant="hero"` at the top would duplicate that and clutter the editorial hero. `StatusBar.jsx` itself is untouched (still used by `Footer`).
- **`GraphPanel` — KEPT, relocated** into the hero's right column as the framed "hero visual". This is the honest, real-data replacement for the mockup's decorative `<node-lattice count=52>`: a live, interactive site graph with a fullscreen expand, which is exactly on-brand for a knowledge-graph blog. It occupies the mockup's `aspect-4/5` bordered frame slot.
- **`NodeDivider` — KEPT**, used once as the section separator between the writing index (§4) and the projects gallery (§5). The mockup's other separators are structural hairlines (`border-t`/`border-b`/`border-y`) rendered as Tailwind `border-border` utilities on the facts strip, marquee, and index rows.

---

## 1. Section: Hero

Full-bleed section, `relative overflow-hidden`, generous vertical padding (target `min-h-screen` feel: `pt-28 pb-16 md:pt-32 md:pb-24`). Inner content constrained to the site's editorial width (`max-w-5xl mx-auto px-4 sm:px-6`) — wider than the current `max-w-3xl` because of the two-column layout.

- **Background:** `<AmbientGraph />` as first child (renders at `opacity-[0.13]`, aria-hidden, `z-0`). Hero content sits in a `relative z-10` wrapper.
- **Entrance:** wrap the left column in a `motion.div` with `initial={{ opacity: 0, y: 24 }}` / `animate={{ opacity: 1, y: 0 }}` / `transition={{ duration: 0.7 }}` (same one-shot pattern as the current hero — acceptable under reduced motion, since it settles to the final state).

**Layout:** two-column grid on `md+` (`md:grid-cols-[1.15fr_0.85fr] gap-10 items-center`), single column stacked on mobile (graph panel below the text).

### Left column (text)

1. **Mono micro-label** (role line), `font-mono-ui text-[11px] tracking-widest uppercase text-text-muted`:
   `Data Engineer — IBM Data & AI` followed by `<span className="cursor-blink">▌</span>` (reuse existing `.cursor-blink`, see §7).
2. **H1** — one single `<h1>` (one per page for a11y) with four visual lines as block `<span>`s; `leading-[0.92] tracking-[-0.02em]`:
   - Line 1 — `font-display italic` (Instrument Serif), `text-[clamp(52px,8.2vw,116px)]`: **Agentic**
   - Line 2 — `font-grotesk font-bold uppercase` (Archivo), `text-[clamp(44px,6.6vw,94px)]`: **Systems**
   - Line 3 — `font-display italic`, `text-[clamp(52px,8.2vw,116px)]`: **that**
   - Line 4 — `font-grotesk font-bold uppercase`, `text-[clamp(44px,6.6vw,94px)]`: **Remember**
   Full reading: *"Agentic **SYSTEMS** that **REMEMBER**"* — ties directly to the site's existing tagline and blog subject matter. Text color `text-text-primary`.
3. **Tagline paragraph**, `max-w-[44ch] text-text-muted mt-6 text-base leading-relaxed` (Inter / default body font — not one of the new display fonts):
   `Data engineer at IBM Data & AI. I write about knowledge graphs, working memory, and the architecture of agents that don't start from zero every session.`
4. **Tag pills** — 5 rounded-full mono pills, `mt-6 flex flex-wrap gap-2`, each `font-mono-ui text-[11px] px-3 py-1 rounded-full border border-border text-text-muted`:
   `Agentic AI` · `Knowledge Graphs` · `Working Memory` · `MCP` · `Enterprise Data`
5. **CTA row**, `mt-8 flex flex-wrap items-center gap-4`:
   - **Primary** (wrapped in `<Magnetic>`): a `react-router-dom` `<Link to="/writing">`, styled as an outline button `border border-primary/40 text-primary rounded-full px-5 py-2 font-mono-ui text-sm hover:bg-primary/10 transition-colors`, label `Read the writing →`.
   - **Secondary:** external `<a>` to `https://github.com/harshpavuluri` (`target="_blank" rel="noopener noreferrer"`, real GitHub URL from `socialLinks`), styled `border border-border text-text-muted rounded-full px-5 py-2 font-mono-ui text-sm hover:text-primary hover:border-primary/40 transition-colors`, label `GitHub ↗`. (Replaces the mockup's fictional "Resume ↗"; no resume asset exists.)

### Right column (hero visual)

- A bordered frame `border border-border rounded-xl bg-bg-card overflow-hidden` at roughly `aspect-[4/5]` on `md+` (allow it to size naturally to `GraphPanel`; do not force the aspect ratio if it clips the graph — `min-h-[380px]` is acceptable). Inside it render `<GraphPanel />`.
- Below the frame: a mono caption row, `mt-2 flex justify-between font-mono-ui text-[11px] tracking-widest uppercase text-text-muted`: left `fig. 01`, right `site graph`.
- On mobile this column stacks under the text block with `mt-10`.

## 2. Section: Facts strip

Full-width band directly under the hero, `border-y border-border`, inner `max-w-5xl mx-auto px-4 sm:px-6`. A 4-cell grid: `grid grid-cols-2 md:grid-cols-4` (2×2 on mobile, 4-across on desktop), each cell `py-5 md:py-6`, cells 2–4 add a left divider on `md+` (`md:border-l md:border-border md:pl-6`). Each cell is two mono lines:

- Line 1 (label): `font-mono-ui text-[10px] tracking-widest uppercase text-text-muted`
- Line 2 (value): `font-mono-ui text-sm uppercase text-text-primary mt-1`

| # | Label | Value |
|---|-------|-------|
| 1 | `Based in` | `Austin, TX` |
| 2 | `Role` | `Data Engineer, IBM` |
| 3 | `Writing on` | `Agentic Systems` |
| 4 | `Essays` | `02 & counting` |

(Values are real and derived from `personalInfo` where applicable; the "Essays" count matches the two current posts. It is a hand-written literal — the strip is a design fixture, not a live counter; the live count already lives in the footer status line.)

## 3. Section: Marquee strip

Full-width, `border-b border-border overflow-hidden`, `py-4`. Inside, one `inline-flex whitespace-nowrap` track with the `.hp-marquee` animation class (§7). The phrase set is **duplicated twice back-to-back** inside the track so the `-50%` translate loops seamlessly. Mark the whole strip `aria-hidden="true"` (decorative, duplicated text).

Each phrase alternates style, separated by a primary-color `✳`:
- odd phrases: `font-display italic text-2xl text-text-primary`
- even phrases: `font-grotesk font-bold uppercase text-xl text-text-primary`
- separator: `<span className="text-primary mx-6">✳</span>`

Phrase order (real themes, replacing the mockup's fictional "Knowledge Graph / Agent Console / Signal Atlas / Fieldnotes"):
`Knowledge Graphs` ✳ `Working Memory` ✳ `Agentic Systems` ✳ `Enterprise Data` ✳ `MCP Servers` ✳ (then the same five repeat)

## 4. Section: Writing index

`max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24`.

- **Header row:** `flex items-baseline justify-between`:
  - Left: `<h2 className="font-display italic text-4xl text-text-primary">` with copy `Selected writing`.
  - Right: `font-mono-ui text-[11px] tracking-widest uppercase text-text-muted`: `./writing — 02 essays`.
- **List:** wrapped in `<ScrollReveal>`. Container `mt-8 border-t border-border`. Drive rows from `getAllPosts()` (currently 2 posts; the list scales as posts are added — no hardcoded rows). Each row is a `react-router-dom` `<Link to={`/writing/${post.slug}`}>` styled as a grid row:
  - `grid items-baseline gap-4 md:gap-5 py-6 border-b border-border transition-colors hover:bg-bg-card`
  - Desktop columns: `md:grid-cols-[56px_1.6fr_1.5fr_130px]`. Mobile: stack to a simpler 2-line layout (`grid-cols-[40px_1fr]` with title + a meta line beneath), so the row never overflows.
  - Column contents:
    1. **Index number** — `font-mono-ui text-text-muted`, the 1-based position zero-padded: `String(i + 1).padStart(2, '0')` → `01`, `02`, …
    2. **Title** — `font-display text-2xl md:text-3xl text-text-primary` = `post.title`.
    3. **Tags** — `font-mono-ui text-[11px] uppercase tracking-wide text-text-muted`, `post.tags.join(' · ')`.
    4. **Date** — `font-mono-ui text-[11px] uppercase tracking-wide text-text-muted text-right`, formatted `new Date(post.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })` (e.g. `Jun 2026`).
  - (The mockup's fictional 5th "role" column — "Lead Engineer" etc. — is dropped; blog posts have no role. Read-time is folded away to keep the row clean; it already appears on each post's own page. If a compact read-time is desired it may be appended to the date column as `· ${post.readTime} min`, but the four columns above are the spec.)

For reference, the two rows this produces today:
- `01 · Your documents are already a graph. You just can't see the edges. · knowledge-graphs · agentic-ai · mcp · ibm · enterprise · Jun 2026` → `/writing/2026-06-04-documents-are-already-a-graph`
- `02 · Agents don't have working memory. Here's how I think we fix that. · agentic-ai · knowledge-graphs · context · architecture · Jun 2026` → `/writing/2026-06-06-agents-dont-have-working-memory`

## 5. Divider

`<NodeDivider className="max-w-5xl mx-auto my-4 md:my-8" />` between the writing index and the gallery.

## 6. Section: Featured projects gallery

Repurposes the mockup's 2-card image gallery to show **two real projects** from `src/data/projects.js` (not dropped, not fictional). `max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24`.

- **Header row** (mirrors §4): left `<h2 className="font-display italic text-4xl text-text-primary">` = `Selected work`; right `font-mono-ui text-[11px] tracking-widest uppercase text-text-muted` = `./work — 02 projects`.
- **Grid:** wrapped in `<ScrollReveal>`, `mt-8 grid grid-cols-1 md:grid-cols-2 gap-6`.
- **Cards:** the two projects are `projects[0]` (**Rainbow Six Siege Analysis**) and `projects[1]` (**Classification Using Graph Convolution**) — both have a real `image` path in `public/images/` and a real GitHub `link`; `projects[1]` (graph neural networks) is directly on-theme. Each card is a `SpotlightCard` rendered as an anchor:
  - `SpotlightCard as="a"` with `href={project.link}`, `target="_blank"`, `rel="noopener noreferrer"`, class `block border border-border rounded-xl bg-bg-card overflow-hidden hover:border-primary/40 transition-colors`.
  - Top: image container `aspect-[16/10] overflow-hidden`, `<img src={project.image} alt={project.title} className="w-full h-full object-cover" loading="lazy" />`.
  - Bottom: `flex items-baseline justify-between gap-4 p-5`:
    - `font-display text-2xl text-text-primary` = `project.title`
    - `font-mono-ui text-[11px] uppercase tracking-wide text-text-muted` = a short source tag = `project.tags.slice(0, 2).join(' · ')` (e.g. `Python · ML`; `PyTorch · Graph Neural Networks`). (The mockup's `./work/slug` path label has no real analog since projects are external GitHub links, so the tag line is used instead.)

## 7. Section: Closing teaser

Full-bleed `relative overflow-hidden`, `py-20 md:py-28`, inner `max-w-5xl mx-auto px-4 sm:px-6`.

- **Background:** a second `<AmbientGraph />` (renders at the same `opacity-[0.13]`; the mockup's slightly different opacities are not worth diverging from the shared component — reuse as-is).
- **Layout:** `grid md:grid-cols-2 gap-8 items-end` in a `relative z-10` wrapper.
  - Left: `<h2 className="font-display text-4xl md:text-6xl text-text-primary leading-tight">` reading `Beyond the` then `<br/>` then `<em className="italic">essays.</em>`.
  - Right: a `text-text-muted` paragraph — `A running log of experiments in graphs, memory, and machine learning — the projects behind the writing.` — followed by a mono link `<Link to="/portfolio" className="inline-block mt-4 font-mono-ui text-sm text-primary border-b border-primary/40 hover:border-primary transition-colors">./portfolio →</Link>`.
- Rationale: the writing index already has its own `All essays →` affordance (route `/writing`), so this closing CTA points to the **portfolio** instead — giving the projects gallery a natural "see more" destination and avoiding a redundant second link to `/writing`.

---

## 8. Theme tokens & fonts

### 8a. `index.html` — load the three new Google Fonts

Alongside the existing Inter `<link>`, add one combined stylesheet link (preconnects already present):

```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

Weights: Archivo 400/600/700 (bold uppercase headers), Instrument Serif regular + italic (`ital@0;1` — the family ships weight 400 only), JetBrains Mono 400/500 (micro-labels). Inter is left exactly as-is.

### 8b. `src/index.css` — add new font tokens to `@theme`

Add three **new, uniquely-named** tokens inside the existing `@theme { … }` block (do not touch `--font-heading`, `--font-body`, or the Tailwind default `--font-mono`/`--font-sans`):

```css
--font-display: 'Instrument Serif', serif;   /* → utility: font-display */
--font-grotesk: 'Archivo', sans-serif;       /* → utility: font-grotesk */
--font-mono-ui: 'JetBrains Mono', monospace; /* → utility: font-mono-ui */
```

Tailwind v4 generates a `font-<name>` utility for each `--font-*` token, so these produce `font-display`, `font-grotesk`, `font-mono-ui`. **Only `Home.jsx` references these utilities**, guaranteeing the scoping requirement — every other page keeps Inter / the default mono untouched.

### 8c. `src/index.css` — marquee keyframe (new)

Add a continuous horizontal-scroll animation. The track holds the phrase list duplicated 2× and translates by `-50%` for a seamless loop:

```css
.hp-marquee {
  animation: hp-marquee 38s linear infinite;
}

@keyframes hp-marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
```

### 8d. Blink cursor — REUSE, do not add

The hero micro-label cursor reuses the **existing** `.cursor-blink` class + `@keyframes blink` already in `src/index.css` (used by the current hero). Do **not** add a duplicate `hp-blink`. The mockup's own blink is superseded by the existing class.

### 8e. Reduced-motion — extend the existing block

Add `.hp-marquee` to the existing `@media (prefers-reduced-motion: reduce)` rule that already sets `animation: none` on `.status-dot`, `.cursor-blink`, `.ambient-float`, `.ambient-float-slow`:

```css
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

## 9. Accessibility

- **Single H1:** the four hero lines are `<span>`s inside one `<h1>`; section headings are `<h2>`. No heading-level skips.
- **Reduced motion:** all *continuous* decorative animations (ambient graph drift, marquee scroll, cursor blink) are disabled by the media query in §8e. The two *one-shot* entrance fades (`motion.div` hero, `ScrollReveal`) settle to their final visible state, so no content is hidden if motion is reduced. `Magnetic` already no-ops under `useReducedMotion()`.
- **Focus-visible:** the global `:focus-visible` rule (2px primary outline) in `src/index.css` already covers every interactive element added here — hero CTAs, index-row links, gallery card anchors, and the teaser link (all real `<a>`/`<Link>` elements). No per-element focus styling needed.
- **Decorative content hidden from AT:** both `AmbientGraph` instances are already `aria-hidden`; the marquee strip gets `aria-hidden="true"` (duplicated decorative text). `GraphPanel`'s controls carry their own aria labels.
- **Images:** each gallery `<img>` has `alt={project.title}` and `loading="lazy"`.
- **Contrast:** all text uses the existing theme tokens (`text-text-primary` / `text-text-muted` / `text-primary`) which are already tuned for both dark and light themes — no new hard-coded colors.

## 10. Manual verification plan

There is no visual-regression suite in this repo, so verification is manual via the browser. Run `npm run dev` and open the local URL; check the homepage (`/`):

1. **No duplicated chrome:** exactly one top nav (global `Navbar`) and one footer (global `Footer`); `Home` renders body content only. The footer still shows the live status line + social links.
2. **Fonts loaded:** hero H1 lines 1 & 3 render in **Instrument Serif italic**; lines 2 & 4 in **Archivo bold uppercase**; all micro-labels/pills/index-numbers/dates in **JetBrains Mono**. Confirm no fallback flash of the wrong family (DevTools → Network → filter "font" shows the three families requested). The rest of the site (About, Writing, Post, Portfolio, Contact) is unchanged Inter — spot-check one other page to confirm the new fonts did **not** leak.
3. **Theme toggle:** use the navbar toggle to switch dark ↔ light. Verify hero, facts strip, marquee, index rows, gallery cards, and both `AmbientGraph` backgrounds all use theme tokens correctly (readable text, visible borders, primary accent = cyan in dark / amber in light). No hard-coded dark-only colors.
4. **Responsive:** at desktop (~1280px) the hero is two columns and the facts strip is 4-across; at tablet (~768px) confirm nothing overflows horizontally; at mobile (~375px) the hero stacks (text then graph panel), facts strip is 2×2, and index rows collapse to the 2-line mobile layout without horizontal scroll. Confirm the marquee clips at the viewport edge (no page-level horizontal scrollbar).
5. **Marquee:** scrolls continuously and loops **seamlessly** (no visible jump at the wrap point).
6. **Reduced motion:** enable OS "reduce motion" (or DevTools → Rendering → "Emulate CSS prefers-reduced-motion"); reload and confirm the ambient graph, marquee, and cursor blink are all static, and hero/scroll content is still fully visible.
7. **Links resolve:** primary CTA → `/writing`; each index row → its `/writing/{slug}` post; each gallery card opens the correct GitHub repo in a new tab; teaser link → `/portfolio`; secondary hero CTA → GitHub in a new tab. No 404s, no `href="#"`.
8. **GraphPanel:** renders inside the hero frame, and its `expand ↗` opens the fullscreen overlay, ESC/close dismisses it.
9. **Keyboard:** Tab through the page; every CTA, index row, gallery card, and the teaser link show the focus-visible outline in a sensible order.
10. **Content correctness:** no placeholder/fictional strings remain (search the rendered page for "Rutgers", "Resume", "Lead Engineer", "NYC" → none present); facts strip shows Austin/IBM; hero reads "Agentic SYSTEMS that REMEMBER".

## 11. Implementation checklist (scope: one page + two shared files)

1. `index.html` — add the combined Google Fonts `<link>` (§8a).
2. `src/index.css` — add 3 font tokens (§8b), `.hp-marquee` + keyframe (§8c), and add `.hp-marquee` to the reduced-motion block (§8e). Do **not** add a blink keyframe (§8d).
3. `src/pages/Home.jsx` — rewrite per §1–§7, using the existing components/data and the new `font-display`/`font-grotesk`/`font-mono-ui` utilities. Remove the `StatusBar` import/usage from this file.
4. Verify per §10.
