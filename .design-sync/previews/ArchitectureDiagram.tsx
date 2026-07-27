import { ArchitectureDiagram } from 'temp-vite'

// ArchitectureDiagram uses @xyflow/react. Nodes are positioned at explicit {x,y}
// coordinates — no force simulation, no timing dependency. ReactFlow internally
// manages its own provider context; no external ReactFlowProvider is needed.
// The component's Tailwind wrapper classes (my-8, border, rounded-xl) won't apply,
// but the ReactFlow canvas and inline-styled node boxes render correctly.

const agentNodes = [
  { id: 'user',     label: 'User',              group: 'leaf',   position: { x: 20,  y: 180 } },
  { id: 'router',   label: 'Agent Router',      group: 'core',   position: { x: 200, y: 180 } },
  { id: 'planner',  label: 'Task Planner',      group: 'core',   position: { x: 400, y: 80  } },
  { id: 'memory',   label: 'Working Memory',    group: 'system', position: { x: 400, y: 200 } },
  { id: 'tools',    label: 'Tool Executor',     group: 'system', position: { x: 400, y: 320 } },
  { id: 'llm',      label: 'LLM (Claude)',      group: 'core',   position: { x: 620, y: 140 } },
  { id: 'db',       label: 'Vector Store',      group: 'leaf',   position: { x: 620, y: 280 } },
  { id: 'output',   label: 'Response',          group: 'leaf',   position: { x: 820, y: 180 } },
]

const agentEdges = [
  { source: 'user',    target: 'router',  label: 'query' },
  { source: 'router',  target: 'planner', label: 'plan' },
  { source: 'router',  target: 'memory',  label: 'recall' },
  { source: 'router',  target: 'tools',   label: 'execute' },
  { source: 'planner', target: 'llm',     label: 'prompt' },
  { source: 'memory',  target: 'llm',     label: 'context' },
  { source: 'tools',   target: 'db',      label: 'query' },
  { source: 'db',      target: 'llm' },
  { source: 'llm',     target: 'output',  label: 'stream' },
]

/** Multi-agent orchestration — shows the full node/edge style system */
export function AgentOrchestration() {
  return (
    <div style={{ width: '1000px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
      <ArchitectureDiagram nodes={agentNodes} edges={agentEdges} height={440} />
    </div>
  )
}

const pipelineNodes = [
  { id: 'raw',     label: 'Raw Documents',    group: 'leaf',   position: { x: 20,  y: 160 } },
  { id: 'chunk',   label: 'Chunker',          group: 'system', position: { x: 220, y: 80  } },
  { id: 'embed',   label: 'Embedder',         group: 'system', position: { x: 220, y: 240 } },
  { id: 'index',   label: 'Vector Index',     group: 'core',   position: { x: 440, y: 160 } },
  { id: 'query',   label: 'Query Engine',     group: 'core',   position: { x: 640, y: 80  } },
  { id: 'rerank',  label: 'Re-ranker',        group: 'system', position: { x: 640, y: 240 } },
  { id: 'gen',     label: 'Generator (LLM)',  group: 'core',   position: { x: 860, y: 160 } },
]

const pipelineEdges = [
  { source: 'raw',   target: 'chunk',  label: 'split' },
  { source: 'raw',   target: 'embed',  label: 'encode' },
  { source: 'chunk', target: 'index',  label: 'store' },
  { source: 'embed', target: 'index',  label: 'store' },
  { source: 'index', target: 'query',  label: 'retrieve' },
  { source: 'query', target: 'rerank', label: 'score' },
  { source: 'rerank',target: 'gen',    label: 'context' },
  { source: 'query', target: 'gen',    label: 'question' },
]

/** RAG pipeline — demonstrates edge labels and a data-flow topology */
export function RAGPipeline() {
  return (
    <div style={{ width: '1000px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
      <ArchitectureDiagram nodes={pipelineNodes} edges={pipelineEdges} height={380} />
    </div>
  )
}
