import { SpotlightCard } from 'temp-vite'

const cardBase: React.CSSProperties = {
  background: 'var(--color-bg-card)',
  border: '1px solid var(--color-border)',
  borderRadius: '12px',
  padding: '24px',
  maxWidth: '380px',
}

/** Default card — shows the spotlight glow on hover */
export function BasicCard() {
  return (
    <SpotlightCard style={cardBase}>
      <div style={{ color: 'var(--color-primary)', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
        Component
      </div>
      <h3 style={{ color: 'var(--color-text-primary)', fontSize: '20px', fontWeight: 600, margin: '0 0 8px 0' }}>
        SpotlightCard
      </h3>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
        Hover to see the cursor-following radial glow. The effect is tracked via CSS custom properties on each mousemove — no React re-renders.
      </p>
    </SpotlightCard>
  )
}

/** Blog post card — richer content showing real use-case */
export function BlogPostCard() {
  return (
    <SpotlightCard
      style={{
        ...cardBase,
        maxWidth: '420px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ background: 'rgba(0,240,255,0.08)', color: 'var(--color-primary)', padding: '2px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 500 }}>
          Agentic AI
        </span>
        <span style={{ color: 'var(--color-text-muted)', fontSize: '12px' }}>5 min read</span>
      </div>
      <h3 style={{ color: 'var(--color-text-primary)', fontSize: '18px', fontWeight: 600, margin: 0, lineHeight: 1.4 }}>
        Building Working Memory into AI Agents
      </h3>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.65, margin: 0 }}>
        How persistent context transforms stateless LLM calls into coherent multi-step reasoning — and what that means for production pipelines.
      </p>
      <div style={{ color: 'var(--color-primary)', fontSize: '13px', fontWeight: 500, marginTop: '4px' }}>
        Read more →
      </div>
    </SpotlightCard>
  )
}

/** Rendered as &lt;article&gt; — the `as` prop swaps the root element */
export function AsArticleElement() {
  return (
    <SpotlightCard
      as="article"
      style={cardBase}
    >
      <header style={{ marginBottom: '16px' }}>
        <div style={{ color: 'var(--color-text-muted)', fontSize: '12px', marginBottom: '4px' }}>
          June 28, 2026
        </div>
        <h2 style={{ color: 'var(--color-text-primary)', fontSize: '17px', fontWeight: 600, margin: 0 }}>
          Rendered as &lt;article&gt;
        </h2>
      </header>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
        The <code style={{ color: 'var(--color-primary)', fontSize: '13px' }}>as</code> prop swaps
        the root element — same spotlight glow effect, semantic HTML output.
      </p>
    </SpotlightCard>
  )
}
