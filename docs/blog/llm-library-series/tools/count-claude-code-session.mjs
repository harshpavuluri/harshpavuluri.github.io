#!/usr/bin/env node
// Summarize a Claude Code session transcript for the part 2 experiment.
// Usage: node count-claude-code-session.mjs ~/.claude/projects/<project>/<session-id>.jsonl [...more]
// Prints LLM turns, tool calls by name, tokens and wall-clock time per session.
import { readFileSync } from 'node:fs'

const READS = new Set(['Read', 'Glob', 'Grep', 'LS', 'NotebookRead'])
const EDITS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])

for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').split('\n').filter(Boolean)
  const turns = new Map() // message.id -> usage (one turn may span several lines)
  const tools = {}
  const times = []
  for (const line of lines) {
    let e
    try { e = JSON.parse(line) } catch { continue }
    if (e.timestamp) times.push(Date.parse(e.timestamp))
    if (e.type !== 'assistant' || !e.message) continue
    const id = e.message.id ?? e.uuid
    if (e.message.usage) turns.set(id, e.message.usage)
    for (const c of e.message.content ?? []) {
      if (c.type === 'tool_use') tools[c.name] = (tools[c.name] ?? 0) + 1
    }
  }
  const sum = k => [...turns.values()].reduce((a, u) => a + (u[k] ?? 0), 0)
  const total = Object.values(tools).reduce((a, b) => a + b, 0)
  const pick = set => Object.entries(tools).filter(([n]) => set.has(n)).reduce((a, [, v]) => a + v, 0)
  const bash = tools.Bash ?? 0
  console.log(JSON.stringify({
    session: file.split('/').pop(),
    llm_turns: turns.size,
    tool_calls: total,
    read_search_calls: pick(READS),
    edit_calls: pick(EDITS),
    bash_calls: bash, // greps/cats via Bash count here; check them by hand if the agent used Bash to read
    by_tool: tools,
    input_tokens: sum('input_tokens') + sum('cache_read_input_tokens') + sum('cache_creation_input_tokens'),
    output_tokens: sum('output_tokens'),
    wall_clock_s: times.length ? Math.round((Math.max(...times) - Math.min(...times)) / 1000) : null,
  }, null, 2))
}
