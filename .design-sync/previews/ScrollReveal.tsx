// page.clock.setFixedTime() in the capture harness freezes performance.now(),
// which prevents Framer Motion from advancing animation progress (elapsed = 0 always).
// MotionGlobalConfig.skipAnimations bypasses all timing so components render in their
// final animated state immediately — correct for static screenshot capture.
;(window as any).HPPortfolio.MotionGlobalConfig.skipAnimations = true

import { ScrollReveal } from 'temp-vite'

const dark: React.CSSProperties = {
  padding: '40px 24px',
  background: 'var(--color-bg-dark)',
}

/** Default variant (fadeUp) — content slides up from y+40, opacity 0→1 */
export function FadeUpDefault() {
  return (
    <div style={dark}>
      <ScrollReveal>
        <div style={{ color: 'var(--color-primary)', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px' }}>
          Scroll reveal
        </div>
        <h2 style={{ color: 'var(--color-text-primary)', fontSize: '24px', fontWeight: 700, margin: '0 0 10px 0', lineHeight: 1.3 }}>
          Working Memory in AI Agents
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '15px', lineHeight: 1.65, margin: 0 }}>
          Persistent context transforms stateless LLM calls into coherent multi-step reasoning — the architectural pattern behind reliable agentic systems.
        </p>
      </ScrollReveal>
    </div>
  )
}

/** fadeLeft variant — element enters from the left (x: -40 → 0) */
export function FadeLeft() {
  return (
    <div style={dark}>
      <ScrollReveal variant="fadeLeft">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '8px', flexShrink: 0,
            background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: 'var(--color-primary)', fontSize: '18px' }}>⚡</span>
          </div>
          <div>
            <h3 style={{ color: 'var(--color-text-primary)', fontSize: '16px', fontWeight: 600, margin: '0 0 6px 0' }}>
              Tool Use at Scale
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
              Composing dozens of specialized tools into coherent agent workflows without losing context between steps.
            </p>
          </div>
        </div>
      </ScrollReveal>
    </div>
  )
}

/** Staggered delays — cascading hero-section entrance timing */
export function StaggeredDelays() {
  return (
    <div style={{ ...dark, display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <ScrollReveal delay={0}>
        <div style={{ color: 'var(--color-primary)', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Staggered with delay prop
        </div>
      </ScrollReveal>
      <ScrollReveal delay={0.15}>
        <h2 style={{ color: 'var(--color-text-primary)', fontSize: '22px', fontWeight: 700, margin: 0 }}>
          Each element enters in sequence
        </h2>
      </ScrollReveal>
      <ScrollReveal delay={0.3}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '15px', lineHeight: 1.65, margin: 0 }}>
          The <code style={{ color: 'var(--color-primary)' }}>delay</code> prop staggers entrance
          timing — a common pattern for hero sections and content feeds.
        </p>
      </ScrollReveal>
    </div>
  )
}

/** scale variant — element zooms from 80% scale at opacity 0 */
export function ScaleVariant() {
  return (
    <div style={{ ...dark, display: 'flex', justifyContent: 'center' }}>
      <ScrollReveal variant="scale">
        <div style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: '12px', padding: '24px', textAlign: 'center', maxWidth: '280px',
        }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)',
            margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: 'var(--color-primary)', fontSize: '22px' }}>◎</span>
          </div>
          <h3 style={{ color: 'var(--color-text-primary)', fontSize: '16px', fontWeight: 600, margin: '0 0 4px 0' }}>
            Scale reveal
          </h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
            Enters from 80% scale at opacity 0 — good for cards and feature callouts.
          </p>
        </div>
      </ScrollReveal>
    </div>
  )
}
