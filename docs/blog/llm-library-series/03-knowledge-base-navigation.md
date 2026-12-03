---
title: "Stop letting your agent guess the query"
date: TBD
description: "An agent connected to a vector store will keep rewriting queries until something comes back. Giving it purpose-built retrieval tools in watsonx Orchestrate cut the calls and the hallucinations."
tags: [agentic-ai, rag, watsonx, context, architecture]
featured: false
readTime: TBD
---

<!-- OUTLINE: replace the notes in each section with prose. [DATA] marks where measurements go. -->

## Hook

- A user question, and the agent's trace: query, weak chunks, reformulated query,
  different weak chunks, then a confident answer stitched from the wrong sources.

---

## How "let the LLM figure it out" retrieval works

- The agent gets a generic knowledge-base search and writes free-text queries.
- Problems: phrasing mismatch between user language and document language, no use of metadata,
  no notion of which collection or document type answers which question, and retry loops.
- Why it leads to hallucination: when retrieval comes back thin, the model fills the gap.

---

## The setup

- Platform: watsonx Orchestrate agent
- Knowledge base: [DATA: vector DB (e.g. Milvus / Elasticsearch / watsonx.data), corpus type and size, chunking]
- Model: [DATA]
- Domain: [DATA: e.g. HR policy, product docs, support tickets; sanitized]

---

## Approach A: open-ended knowledge base access

- How it's configured: the agent is attached to the knowledge base directly and decides the queries.
- Sample trace.

---

## Approach B: purpose-built query tools

- Tools that encode the navigation: e.g. `lookup_policy(region, topic)`, `get_product_spec(sku)`,
  each one owning its query construction, metadata filters, collection choice and top-k.
- Tool descriptions as the catalogue: the LLM picks *which* tool and fills typed arguments,
  and the tool builds the retrieval.
- What happens when no tool fits: fallback search, or "I don't know."
- Sample tool definition: [insert sanitized example]

---

## Results

[DATA: before/after table: LLM calls, retrieval calls, latency, answer correctness,
 groundedness / hallucination rate, citation accuracy]

- How quality was judged: [DATA: human-graded rubric, LLM-as-judge, gold answers]
- Headline numbers.
- A side-by-side example: the same question, both answers.
- Where tools cost you: upfront design, less flexibility for unexpected questions.

---

## When to use which

- Tools are a good fit for known question types, structured metadata and high-stakes answers.
- Open retrieval is still useful for exploration, long-tail questions, and as a fallback behind tools.
- A hybrid where tools come first and open search is the last resort.

---

## Closing the series

- Bring the three parts together: the codebase map and the retrieval tools are the same idea,
  a catalogue that sits outside the model.
- Final takeaway.
