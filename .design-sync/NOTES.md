# Design Sync Notes

## Repo shape
- Vite SPA (not a component library) — `private: true`, JSX-only, no `.d.ts` files
- Converter runs in **synth-entry mode** from `src/` (no dist library entry)
- Tailwind v4 via `@theme` block in `src/index.css` — tokens are CSS custom properties (`--color-primary`, `--color-bg-dark`, etc.)

## Known dependencies
- **Navbar** imports from `react-router-dom` (`<Link>`) — may need a `RouterProvider` wrapper in `cfg.provider` if previews throw router context errors
- **Data viz components** (KnowledgeGraph, SiteGraph, TagNetwork, AmbientGraph) use `react-force-graph-2d` or `@xyflow/react` with real data props — previews need synthetic data passed as props
- **ArchitectureDiagram** uses `@xyflow/react` — needs synthetic node/edge data with explicit `position: {x,y}` (no ReactFlowProvider wrapper needed — `<ReactFlow>` creates its own)

## Excluded components (reasons)
- `CommandPalette` — imports `react-router-dom`, site-specific data files (`../data/socialLinks`, `../data/personalInfo`), backend posts loader
- `ParticleBackground` — tsparticles integration; site-specific background, limited design value in isolation
- `PostToc` — table of contents, depends on DOM heading traversal (no useful static preview)
- `GraphPanel` — wraps SiteGraph; redundant given SiteGraph is included
- `PageviewTracker` — Firestore/analytics, no visual output
- `ViewCount` — Firestore backend, no visual output
- `StatusBar` — imports `siteStats.js` → `posts.js` which uses `import.meta.glob` (Vite-only, esbuild fails)
- `TagNetwork` — imports `extractTags`/`tagCooccurrence` from `posts.js` which has `import.meta.glob` at module level
- `Navbar` — imports `openCommandPalette` from `CommandPalette.jsx` → `posts.js` → `import.meta.glob`

**Fix path**: split `src/lib/posts.js` into `posts-utils.js` (pure functions) and `posts-loader.js` (Vite glob). Update `TagNetwork`, `StatusBar` (via `siteStats`), and `CommandPalette` to import from `posts-utils.js`. Then all three components can re-join the sync.

## Bundle entry
Uses `src/design-system.js` barrel (explicit `cfg.entry`) instead of synth-entry. This prevents esbuild from auto-discovering and bundling files with `import.meta.glob`.

## MotionGlobalConfig export in barrel
`src/design-system.js` exports `MotionGlobalConfig` from `framer-motion`. This makes `window.HPPortfolio.MotionGlobalConfig` available to preview modules so they can call `.skipAnimations = true` before React renders.

## Providers required
- `KnowledgeGraph`, `ArchitectureDiagram`, `SiteGraph` use `useTheme()` — throws without `ThemeProvider`
- `SiteGraph` uses `useNavigate()` — throws without a router context (`MemoryRouter` wraps it)
- Config: `cfg.provider = {component: "ThemeProvider", inner: {component: "MemoryRouter"}}` with `extraEntries: ["react-router-dom"]`

## Preview authoring patterns (hard-won)

### Framer Motion — frozen clock problem
`page.clock.setFixedTime()` in the capture harness freezes `performance.now()`. Framer Motion calculates `elapsed = performance.now() - startTime = 0` → `whileInView` / `initial="hidden"` animations never advance → components render at opacity 0 permanently.

**Fix**: Add at module level in the preview `.tsx` before any imports:
```tsx
;(window as any).HPPortfolio.MotionGlobalConfig.skipAnimations = true
```
This bypasses ALL Framer Motion timing. Required for any preview using `whileInView`, `animate`, or `initial` props.

Note: `prefers-reduced-motion` does NOT fix this — Framer Motion's reduced-motion path only affects positional keys (x/y/scale), not opacity.

### Force-graph — frozen clock problem
d3-force uses d3-timer which uses `performance.now()` for its tick loop. Frozen clock → simulation never ticks → nodes at undefined positions → blank canvas.

**Fix**: Provide `fx`/`fy` (pinned positions) on every node. Use a `ring()` helper in previews. Also give the outer wrapper `style={{ width: '800px' }}` so ResizeObserver returns a real value.

### Tailwind utility classes
All Tailwind utility classes (`flex`, `h-px`, `absolute`, `w-full`, `bg-gradient-to-r`, etc.) are absent in previews. Only CSS custom properties and custom classes in `src/design-system.css` work.

- **NodeDivider**: `InContentContext` grades `thin` (all styling is Tailwind). `StyleSimulation` uses inline styles.
- **SectionDivider**: Use dark hardcoded hex wrappers (`#1e1e2e` / `#111118`) so the SVG paths (filled with near-white `var(--color-bg-dark)`) are visible.

### Headless theme default
ThemeProvider defaults to **light mode** in headless Playwright (no localStorage). Primary = amber `#b45309`, bg-dark = `#fafaf8`, bg-card = `#f5f2eb`.

## Known render states
- `[RENDER_THIN] AmbientGraph/InContentContext` — intentionally decorative, but preview is graded `good` since light-mode token visibility is strong enough. `opacity-[0.13]` Tailwind class doesn't apply in preview so SVG is at full opacity (better for inspection).
- `[RENDER_THIN] NodeDivider/InContentContext` — graded `thin`; `StyleSimulation` cell graded `good`.
- `[RENDER_THIN] SectionDivider` — graded `good` after switching to dark hardcoded wrapper backgrounds.

## Re-sync risks
- Tailwind v4 generates utility classes at build time via `@tailwindcss/vite` — compiled CSS in `ds-bundle/` reflects classes actually used in the synced components only
- Data viz previews use synthetic/hardcoded data — if real data shape changes (graph node schema), authored previews may need updating
- If framer-motion is upgraded, verify `MotionGlobalConfig.skipAnimations` still works (v12.33.0 confirmed)

## First push — 2026-06-28
All 10 components uploaded to project `70cbdf92-fa06-41d6-819c-5575d60df86b`:
SpotlightCard (3✓), ScrollReveal (4✓), KnowledgeGraph (2✓), AmbientGraph (2✓),
ArchitectureDiagram (2✓), Magnetic (2✓), NodeDivider (1✓ 1~), ReadingProgress (2✓),
SectionDivider (2✓), SiteGraph (2✓)
