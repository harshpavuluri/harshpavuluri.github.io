import { AmbientGraph } from 'temp-vite'

// AmbientGraph is aria-hidden and opacity-[0.13] on the live site.
// In design-sync previews, the Tailwind opacity and absolute/inset-0 classes
// don't apply — the SVG renders at full opacity in flow, which makes the
// graph much more visible here than on the live site (intentionally, for inspection).
// The ambient-float and ambient-float-slow CSS animation classes ARE defined
// in design-system.css, so the drifting animation is active in the preview.

const hero: React.CSSProperties = {
  position: 'relative',
  overflow: 'hidden',
  background: 'var(--color-bg-dark)',
  borderRadius: '12px',
  padding: '32px 24px',
}

/** Graph shown at full opacity against the dark hero background — shows the SVG shape */
export function HeroContext() {
  return (
    <div style={{ ...hero, width: '800px' }}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ color: 'var(--color-primary)', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px', fontFamily: 'Inter, sans-serif' }}>
          Decorative background
        </div>
        <h2 style={{ color: 'var(--color-text-primary)', fontSize: '28px', fontWeight: 700, margin: '0 0 8px 0', fontFamily: 'Inter, sans-serif' }}>
          Agentic AI Systems
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '15px', margin: 0, fontFamily: 'Inter, sans-serif' }}>
          Persistent context, tool use, and multi-step reasoning.
        </p>
      </div>
      <AmbientGraph />
    </div>
  )
}

/** Isolated view — shows the SVG node and edge structure in detail */
export function Isolated() {
  return (
    <div style={{
      background: 'var(--color-bg-dark)',
      borderRadius: '12px',
      padding: '16px',
      width: '800px',
      border: '1px solid var(--color-border)',
    }}>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', fontFamily: 'Inter, sans-serif', marginBottom: '8px', letterSpacing: '0.04em' }}>
        AmbientGraph — decorative, aria-hidden, 0.13 opacity on live site
      </div>
      <AmbientGraph />
    </div>
  )
}
