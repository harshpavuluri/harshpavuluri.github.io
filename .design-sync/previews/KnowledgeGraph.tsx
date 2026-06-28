import { KnowledgeGraph } from 'temp-vite'

// Nodes include explicit x/y/fx/fy so the force simulation doesn't need to run
// before positions are known (page.clock.setFixedTime freezes Date.now, which can
// stall d3-force's alpha-decay timer on the first tick).
function ring(count: number, r: number, cx = 0, cy = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 2 * Math.PI - Math.PI / 2
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), fx: cx + r * Math.cos(a), fy: cy + r * Math.sin(a) }
  })
}

const ringPos = ring(8, 120)
const agenticsNodes = [
  { id: 'ag1', label: 'Agentic AI',        group: 'core',   ...ringPos[0] },
  { id: 'ag2', label: 'Working Memory',    group: 'core',   ...ringPos[1] },
  { id: 'ag3', label: 'Tool Use',          group: 'core',   ...ringPos[2] },
  { id: 'ag4', label: 'LLM Orchestration', group: 'system', ...ringPos[3] },
  { id: 'ag5', label: 'Data Engineering',  group: 'system', ...ringPos[4] },
  { id: 'ag6', label: 'RAG Pipelines',     group: 'system', ...ringPos[5] },
  { id: 'ag7', label: 'Context Windows',   group: 'core',   ...ringPos[6] },
  { id: 'ag8', label: 'Multi-Agent',       group: 'core',   ...ringPos[7] },
]

const agenticsLinks = [
  { source: 'ag1', target: 'ag2' }, { source: 'ag1', target: 'ag3' },
  { source: 'ag1', target: 'ag4' }, { source: 'ag1', target: 'ag8' },
  { source: 'ag2', target: 'ag7' }, { source: 'ag3', target: 'ag4' },
  { source: 'ag4', target: 'ag6' }, { source: 'ag5', target: 'ag6' },
  { source: 'ag8', target: 'ag4' },
]

/** Full agentic AI topic graph — 8 interconnected concepts */
export function AgenticsTopicGraph() {
  return (
    <div style={{ background: 'var(--color-bg-dark)', borderRadius: '12px', overflow: 'hidden', width: '800px' }}>
      <KnowledgeGraph nodes={agenticsNodes} links={agenticsLinks} height={400} />
    </div>
  )
}

const dataRingPos = ring(5, 90)
const dataNodes = [
  { id: 'd1', label: 'IBM Watson',   group: 'system', ...dataRingPos[0] },
  { id: 'd2', label: 'Apache Spark', group: 'system', ...dataRingPos[1] },
  { id: 'd3', label: 'Data Lakes',   group: 'system', ...dataRingPos[2] },
  { id: 'd4', label: 'AI Pipelines', group: 'core',   ...dataRingPos[3] },
  { id: 'd5', label: 'Claude SDK',   group: 'core',   ...dataRingPos[4] },
]

const dataLinks = [
  { source: 'd1', target: 'd4' }, { source: 'd2', target: 'd3' },
  { source: 'd3', target: 'd4' }, { source: 'd4', target: 'd5' },
  { source: 'd5', target: 'd1' },
]

/** Compact 5-node cluster — focused data engineering tag subset */
export function DataEngineeringCluster() {
  return (
    <div style={{ background: 'var(--color-bg-dark)', borderRadius: '12px', overflow: 'hidden', width: '800px' }}>
      <KnowledgeGraph nodes={dataNodes} links={dataLinks} height={280} />
    </div>
  )
}
