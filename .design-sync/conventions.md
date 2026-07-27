# Preview authoring conventions

## Import format
```tsx
import { ComponentName } from 'temp-vite'
```
Shimmed to `window.HPPortfolio.ComponentName` by the story-imports esbuild plugin.

## Framer Motion guard (required for animated components)
Any preview that wraps a component using framer-motion `animate`, `whileInView`, or `initial` props must include this at the very top of the file (before imports):
```tsx
;(window as any).HPPortfolio.MotionGlobalConfig.skipAnimations = true
```
Without it, `page.clock.setFixedTime()` in the capture harness freezes `performance.now()` and animations never advance.

## Force-graph nodes (KnowledgeGraph, SiteGraph)
Always provide `x`, `y`, `fx`, `fy` on every node. Use the `ring()` helper:
```tsx
function ring(count: number, r: number, cx = 0, cy = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 2 * Math.PI - Math.PI / 2
    return { x: cx + r * Math.cos(a), fx: cx + r * Math.cos(a),
             y: cy + r * Math.sin(a), fy: cy + r * Math.sin(a) }
  })
}
```
Wrap the graph in `<div style={{ width: '800px' }}>` so `containerRef.current.offsetWidth` returns a real value.

## Layout
- Use **inline styles** for all layout (no Tailwind utility classes — they're absent without the Tailwind preprocessor)
- CSS custom properties (`var(--color-primary)`, `var(--color-bg-dark)`, etc.) and custom classes (`.spotlight-card`, `.glow-cyan`, `.glow-border`, `.ambient-float`) work correctly
- ThemeProvider defaults to **light mode** in headless capture: `--color-primary` = `#b45309` (amber)

## Export naming
Each named export becomes one card cell in the design project. Keys in the grade JSON must match export names exactly (case-sensitive).

## Cell count guideline
- Simple components: 2–3 cells
- Animation wrappers: 3–4 cells (show variant prop diversity)
- Data-viz components: 2 cells (different dataset topologies)
- Layout/divider components: 2 cells (default + prop variant)
