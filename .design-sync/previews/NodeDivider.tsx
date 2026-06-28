import { NodeDivider } from 'temp-vite'

// NodeDivider relies on Tailwind utility classes (flex items-center, h-px, bg-gradient-to-r,
// from-transparent, to-primary/30, w-1.5, h-1.5, rounded-full, bg-primary/60) for ALL
// of its visual styling. Without Tailwind, the component renders as invisible divs.
// The previews below wrap NodeDivider in a flex container (so layout works) and show
// a replicated "simulation" of what it looks like with its intended styling for reference.

const dark: React.CSSProperties = {
  padding: '28px 24px',
  background: 'var(--color-bg-dark)',
  fontFamily: 'Inter, sans-serif',
}

/** Component as rendered — flex layout applies via wrapper; gradient lines require Tailwind */
export function InContentContext() {
  return (
    <div style={dark}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.6, margin: '0 0 20px 0' }}>
        Working memory enables agents to maintain coherent state across dozens of tool calls,
        transforming isolated LLM completions into collaborative reasoning chains.
      </p>
      {/* Wrapper provides the flex layout that NodeDivider's className="flex items-center" would supply */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0' }}>
        <NodeDivider />
      </div>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
        The node acts as a visual breadcrumb — a graph edge with a midpoint dot, echoing
        the knowledge-graph motif used throughout the site.
      </p>
    </div>
  )
}

/** Visual simulation — inline styles replicating NodeDivider's Tailwind-powered appearance */
export function StyleSimulation() {
  const dot: React.CSSProperties = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'rgba(0,240,255,0.6)',
    flexShrink: 0,
    margin: '0 6px',
  }
  const lineLeft: React.CSSProperties = {
    flex: '2',
    height: '1px',
    background: 'linear-gradient(to right, transparent, rgba(0,240,255,0.3))',
  }
  const lineRight: React.CSSProperties = {
    flex: '3',
    height: '1px',
    background: 'linear-gradient(to right, rgba(0,240,255,0.3), transparent)',
  }
  return (
    <div style={dark}>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
        NodeDivider — visual simulation (inline styles)
      </div>
      {/* Replicated appearance */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '8px 0 24px 0' }}>
        <div style={lineLeft} />
        <div style={dot} />
        <div style={lineRight} />
      </div>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', lineHeight: 1.5 }}>
        On the live site, Tailwind generates gradient lines (<code style={{ color: 'var(--color-primary)', fontSize: '10px' }}>bg-gradient-to-r from-transparent to-primary/30</code>)
        and a 6×6px dot (<code style={{ color: 'var(--color-primary)', fontSize: '10px' }}>bg-primary/60</code>).
      </div>
    </div>
  )
}
