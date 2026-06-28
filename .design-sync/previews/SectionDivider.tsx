import { SectionDivider } from 'temp-vite'

// SectionDivider relies on Tailwind for absolute/w-full/h-full positioning.
// Without Tailwind those classes are inert — the SVG renders at ~300px intrinsic width.
// To make the diagonal shape clearly visible:
//   - Section wrappers use hardcoded dark hex colors so the SVG paths
//     (filled with var(--color-bg-dark) = #fafaf8 in light theme) contrast sharply.
//   - The visual is inverted from live-site dark→dark, but clearly communicates
//     the diagonal shape and flip prop behavior.

const section: React.CSSProperties = {
  padding: '20px 24px',
  fontSize: '13px',
  fontFamily: 'Inter, sans-serif',
}

/** Default orientation — diagonal flows from upper-left to lower-right */
export function DefaultDivider() {
  return (
    <div style={{ width: '480px', overflow: 'hidden' }}>
      <div style={{ ...section, background: '#1e1e2e', color: '#94a3b8' }}>
        Section A
      </div>
      <div style={{ height: '96px', background: '#1e1e2e', position: 'relative' }}>
        <SectionDivider />
      </div>
      <div style={{ ...section, background: '#111118', color: '#94a3b8' }}>
        Section B
      </div>
    </div>
  )
}

/** flip prop — diagonal reverses direction (lower-left to upper-right) */
export function FlippedDivider() {
  return (
    <div style={{ width: '480px', overflow: 'hidden' }}>
      <div style={{ ...section, background: '#111118', color: '#94a3b8' }}>
        Section A
      </div>
      <div style={{ height: '96px', background: '#111118', position: 'relative' }}>
        <SectionDivider flip />
      </div>
      <div style={{ ...section, background: '#1e1e2e', color: '#94a3b8' }}>
        Section B
      </div>
    </div>
  )
}
