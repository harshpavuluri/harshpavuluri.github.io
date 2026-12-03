#!/usr/bin/env node
// Summarize Claude Code session transcripts for the part 2 experiment.
//
// Usage:
//   node count-claude-code-session.mjs <session.jsonl> [more.jsonl ...]
//   node count-claude-code-session.mjs --label root-only <session.jsonl> ...   (adds a label column)
//   node count-claude-code-session.mjs --csv ...                               (one CSV row per session)
//
// Sessions live in ~/.claude/projects/<project>/<session-id>.jsonl. Subagent transcripts
// (e.g. Sonnet/Haiku implementers spawned by an Opus planner) are picked up automatically
// from ~/.claude/projects/<project>/<session-id>/subagents/*.jsonl, and from sidechain lines
// inside the main file, so one session = the whole pipeline.
//
// Reports LLM turns, tool calls (reads/searches vs edits vs Bash), tokens and wall-clock,
// in total and per model.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, basename, dirname } from 'node:path'

const READS = new Set(['Read', 'Glob', 'Grep', 'LS', 'NotebookRead'])
const EDITS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])
const BASH_READ = /^\s*(cat|head|tail|less|grep|rg|find|ls|sed -n|awk|tree|wc)\b/

const args = process.argv.slice(2)
const csv = args.includes('--csv')
const li = args.indexOf('--label')
const label = li >= 0 ? args[li + 1] : ''
const files = args.filter((a, i) => !a.startsWith('--') && !(li >= 0 && i === li + 1))
if (!files.length) {
  console.error('usage: count-claude-code-session.mjs [--csv] [--label NAME] <session.jsonl> ...')
  process.exit(1)
}

function transcriptFiles(main) {
  const out = [main]
  const sub = join(dirname(main), basename(main, '.jsonl'), 'subagents')
  if (existsSync(sub)) {
    for (const f of readdirSync(sub)) if (f.endsWith('.jsonl')) out.push(join(sub, f))
  }
  return out
}

function emptyStats() {
  return { llm_turns: 0, tool_calls: 0, read_search_calls: 0, edit_calls: 0, bash_calls: 0,
           input_tokens: 0, output_tokens: 0 }
}

function summarize(main) {
  const turns = new Map() // message.id -> { model, usage, tools[] } (one turn can span several lines)
  const times = []
  for (const file of transcriptFiles(main)) {
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (!line) continue
      let e
      try { e = JSON.parse(line) } catch { continue }
      if (e.timestamp) times.push(Date.parse(e.timestamp))
      if (e.type !== 'assistant' || !e.message) continue
      const id = `${file}:${e.message.id ?? e.uuid}`
      const t = turns.get(id) ?? { model: e.message.model ?? 'unknown', usage: null, tools: [] }
      if (e.message.usage) t.usage = e.message.usage
      for (const c of e.message.content ?? []) if (c.type === 'tool_use') t.tools.push(c)
      turns.set(id, t)
    }
  }
  const total = emptyStats()
  const byModel = {}
  const byTool = {}
  for (const t of turns.values()) {
    if (t.model === '<synthetic>') continue
    const m = (byModel[t.model] ??= emptyStats())
    for (const s of [total, m]) {
      s.llm_turns++
      const u = t.usage ?? {}
      s.input_tokens += (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
      s.output_tokens += u.output_tokens ?? 0
      for (const c of t.tools) {
        s.tool_calls++
        if (READS.has(c.name)) s.read_search_calls++
        else if (EDITS.has(c.name)) s.edit_calls++
        else if (c.name === 'Bash') {
          s.bash_calls++
          if (BASH_READ.test(c.input?.command ?? '')) s.read_search_calls++ // cat/grep via Bash count as reads
        }
      }
    }
    for (const c of t.tools) byTool[c.name] = (byTool[c.name] ?? 0) + 1
  }
  const wall = times.length ? Math.round((Math.max(...times) - Math.min(...times)) / 1000) : null
  return { session: basename(main, '.jsonl'), label, ...total, wall_clock_s: wall, by_model: byModel, by_tool: byTool }
}

const results = files.map(summarize)
if (csv) {
  const cols = ['label', 'session', 'llm_turns', 'tool_calls', 'read_search_calls', 'edit_calls',
                'bash_calls', 'input_tokens', 'output_tokens', 'wall_clock_s']
  console.log(cols.join(','))
  for (const r of results) console.log(cols.map(c => r[c] ?? '').join(','))
} else {
  for (const r of results) console.log(JSON.stringify(r, null, 2))
}
