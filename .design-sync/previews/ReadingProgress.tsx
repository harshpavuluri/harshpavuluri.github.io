// ReadingProgress renders as position:fixed with scaleX driven by scroll position.
// In a static preview, scrollYProgress = 0 → scaleX = 0 (invisible). These cells
// simulate the bar's visual appearance at different progress states using the same
// gradient and geometry, so designers can see what the component looks like in use.

const wrap: React.CSSProperties = {
  padding: '32px 24px',
  background: 'var(--color-bg-dark)',
  fontFamily: 'Inter, sans-serif',
}

const label: React.CSSProperties = {
  color: 'var(--color-text-muted)',
  fontSize: '11px',
  letterSpacing: '0.06em',
  textTransform: 'uppercase' as const,
  marginBottom: '10px',
}

// Replicates the exact visual of ReadingProgress using inline styles and the same
// gradient tokens. position:fixed and scaleX are simulated statically.
function ProgressBar({ progress, caption }: { progress: number; caption: string }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ ...label }}>{caption} — {Math.round(progress * 100)}%</div>
      <div style={{ position: 'relative', height: '2px', background: 'var(--color-border)', borderRadius: '1px', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '100%',
          width: `${progress * 100}%`,
          background: `linear-gradient(to right, var(--color-primary), var(--color-primary), var(--color-secondary))`,
          transformOrigin: 'left',
          transition: 'none',
        }} />
      </div>
    </div>
  )
}

/** Simulated progress states — what the 2px bar looks like at low, mid, and full scroll */
export function ProgressSimulation() {
  return (
    <div style={wrap}>
      <div style={{ color: 'var(--color-text-primary)', fontSize: '15px', fontWeight: 600, marginBottom: '24px' }}>
        ReadingProgress — visual states
      </div>
      <ProgressBar progress={0.08} caption="Near top" />
      <ProgressBar progress={0.5}  caption="Midpoint" />
      <ProgressBar progress={1.0}  caption="Bottom (complete)" />
      <div style={{ color: 'var(--color-text-muted)', fontSize: '12px', marginTop: '8px', lineHeight: 1.6 }}>
        The component mounts as <code style={{ color: 'var(--color-primary)', fontSize: '11px' }}>position: fixed</code> below the navbar,
        tracking the page's scroll depth in real time.
      </div>
    </div>
  )
}

/** Shows placement context — fixed below the 64px navbar, full viewport width */
export function PlacementDiagram() {
  return (
    <div style={{ ...wrap, padding: '24px' }}>
      <div style={{ color: 'var(--color-text-primary)', fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>
        Placement: fixed top-16 (below navbar)
      </div>
      {/* Mock navbar */}
      <div style={{
        height: '64px',
        background: 'rgba(10,10,15,0.95)',
        border: '1px solid var(--color-border)',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        color: 'var(--color-text-muted)',
        fontSize: '12px',
        position: 'relative',
      }}>
        Navbar (z-50)
        {/* Reading progress bar — fixed just below navbar */}
        <div style={{
          position: 'absolute',
          bottom: -2,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(to right, var(--color-primary) 60%, var(--color-secondary))`,
        }} />
      </div>
      <div style={{
        height: '80px',
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderTop: 'none',
        borderRadius: '0 0 8px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-text-muted)',
        fontSize: '12px',
      }}>
        Page content (scrollable)
      </div>
    </div>
  )
}
