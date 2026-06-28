import { SiteGraph } from 'temp-vite'

// SiteGraph uses react-force-graph-2d (d3-force). page.clock.setFixedTime() in
// the capture harness freezes performance.now() → d3-timer never fires → nodes
// stay at undefined positions → blank canvas. Fix: provide fx/fy on every node
// so positions are fixed and don't require the simulation to run.
// useNavigate() requires MemoryRouter, which is already in cfg.provider chain.

function ring(count: number, r: number, cx = 0, cy = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 2 * Math.PI - Math.PI / 2
    return {
      x: cx + r * Math.cos(a), fx: cx + r * Math.cos(a),
      y: cy + r * Math.sin(a), fy: cy + r * Math.sin(a),
    }
  })
}

// Blog site graph: core hub → posts → tags topology
const blogRing = ring(6, 110, 200, 140)
const tagRing  = ring(4,  60, 200, 140)

const blogData = {
  nodes: [
    { id: 'site',    label: 'harshpavuluri.com', group: 'core',    val: 16, ...blogRing[0] },
    { id: 'blog',    label: 'Blog',              group: 'hub',     val: 12, ...blogRing[1] },
    { id: 'about',   label: 'About',             group: 'hub',     val: 10, ...blogRing[2] },
    { id: 'p1',      label: 'Working Memory',    group: 'post',    val: 6,  ...blogRing[3] },
    { id: 'p2',      label: 'Tool Use at Scale', group: 'post',    val: 6,  ...blogRing[4] },
    { id: 'p3',      label: 'Agentic Patterns',  group: 'post',    val: 5,  ...blogRing[5] },
    { id: 'tag-ai',  label: 'agentic-ai',        group: 'tag',     val: 4,  ...tagRing[0] },
    { id: 'tag-de',  label: 'data-engineering',  group: 'tag',     val: 4,  ...tagRing[1] },
    { id: 'tag-llm', label: 'llm',               group: 'tag',     val: 4,  ...tagRing[2] },
    { id: 'tag-rag', label: 'rag',               group: 'tag',     val: 3,  ...tagRing[3] },
  ],
  links: [
    { source: 'site', target: 'blog' },
    { source: 'site', target: 'about' },
    { source: 'blog', target: 'p1' },
    { source: 'blog', target: 'p2' },
    { source: 'blog', target: 'p3' },
    { source: 'p1',   target: 'tag-ai' },
    { source: 'p1',   target: 'tag-llm' },
    { source: 'p2',   target: 'tag-ai' },
    { source: 'p2',   target: 'tag-de' },
    { source: 'p3',   target: 'tag-rag' },
    { source: 'p3',   target: 'tag-llm' },
  ],
}

/** Panel mode (default) — compact graph with drag/hover/click, no zoom */
export function PanelMode() {
  return (
    <div style={{ background: 'var(--color-bg-dark)', borderRadius: '12px', overflow: 'hidden', width: '800px' }}>
      <SiteGraph data={blogData} height={300} mode="panel" />
    </div>
  )
}

// Fullscreen mode with more nodes and explicit width
const fsRing = ring(8, 150, 300, 220)
const fsTag  = ring(5,  80, 300, 220)
const fsData = {
  nodes: [
    { id: 'core',   label: 'harshpavuluri.com', group: 'core',    val: 18, ...fsRing[0] },
    { id: 'blog',   label: 'Blog',              group: 'hub',     val: 13, ...fsRing[1] },
    { id: 'about',  label: 'About',             group: 'hub',     val: 10, ...fsRing[2] },
    { id: 'proj',   label: 'Projects',          group: 'hub',     val: 10, ...fsRing[3] },
    { id: 'p1',     label: 'Working Memory',    group: 'post',    val: 7,  ...fsRing[4] },
    { id: 'p2',     label: 'Tool Use',          group: 'post',    val: 6,  ...fsRing[5] },
    { id: 'sk1',    label: 'Python',            group: 'skill',   val: 5,  ...fsRing[6] },
    { id: 'sk2',    label: 'dbt',               group: 'skill',   val: 5,  ...fsRing[7] },
    { id: 'tag1',   label: 'agentic-ai',        group: 'tag',     val: 4,  ...fsTag[0] },
    { id: 'tag2',   label: 'data-eng',          group: 'tag',     val: 4,  ...fsTag[1] },
    { id: 'tag3',   label: 'llm',               group: 'tag',     val: 4,  ...fsTag[2] },
    { id: 'pr1',    label: 'Claude CLI',        group: 'project', val: 6,  ...fsTag[3] },
    { id: 'pr2',    label: 'RAG Pipeline',      group: 'project', val: 6,  ...fsTag[4] },
  ],
  links: [
    { source: 'core',  target: 'blog' },
    { source: 'core',  target: 'about' },
    { source: 'core',  target: 'proj' },
    { source: 'blog',  target: 'p1' },
    { source: 'blog',  target: 'p2' },
    { source: 'about', target: 'sk1' },
    { source: 'about', target: 'sk2' },
    { source: 'p1',    target: 'tag1' },
    { source: 'p2',    target: 'tag2' },
    { source: 'p2',    target: 'tag3' },
    { source: 'proj',  target: 'pr1' },
    { source: 'proj',  target: 'pr2' },
    { source: 'pr1',   target: 'tag1' },
  ],
}

/** Fullscreen mode — pan and zoom enabled, larger node set */
export function FullscreenMode() {
  return (
    <div style={{ background: 'var(--color-bg-dark)', borderRadius: '12px', overflow: 'hidden', width: '800px' }}>
      <SiteGraph data={fsData} height={460} mode="fullscreen" />
    </div>
  )
}
