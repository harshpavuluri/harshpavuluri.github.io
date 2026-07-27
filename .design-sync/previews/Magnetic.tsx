// Magnetic renders a motion.div at its resting position (x=0, y=0) in static
// screenshots — the spring offset only activates on mousemove. No need for
// skipAnimations since no opacity/enter animations are used.
import { Magnetic } from 'temp-vite'

const dark: React.CSSProperties = {
  padding: '40px 32px',
  background: 'var(--color-bg-dark)',
  display: 'flex',
  gap: '24px',
  alignItems: 'center',
  flexWrap: 'wrap' as const,
}

/** Wrapping a CTA button — the most common usage pattern */
export function WrappingACTA() {
  return (
    <div style={dark}>
      <Magnetic>
        <button style={{
          background: 'var(--color-primary)',
          color: '#000',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 600,
          fontSize: '14px',
          border: 'none',
          borderRadius: '8px',
          padding: '12px 28px',
          cursor: 'pointer',
          letterSpacing: '0.02em',
        }}>
          Read Post
        </button>
      </Magnetic>
      <Magnetic strength={0.5}>
        <button style={{
          background: 'transparent',
          color: 'var(--color-primary)',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 500,
          fontSize: '14px',
          border: '1px solid rgba(0,240,255,0.3)',
          borderRadius: '8px',
          padding: '12px 28px',
          cursor: 'pointer',
        }}>
          View All
        </button>
      </Magnetic>
    </div>
  )
}

/** Wrapping a social/icon link — strength controls how far it drifts */
export function WrappingAnIconLink() {
  const iconBtn: React.CSSProperties = {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'rgba(0,240,255,0.06)',
    border: '1px solid rgba(0,240,255,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: 'var(--color-primary)',
    fontSize: '18px',
    textDecoration: 'none',
  }
  return (
    <div style={dark}>
      <Magnetic strength={0.4}>
        <div style={iconBtn}>↗</div>
      </Magnetic>
      <Magnetic strength={0.4}>
        <div style={iconBtn}>◎</div>
      </Magnetic>
      <Magnetic strength={0.4}>
        <div style={iconBtn}>⚡</div>
      </Magnetic>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>
        strength=0.4 (default 0.3)
      </div>
    </div>
  )
}
