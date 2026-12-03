---
title: "Stop letting your agent guess the query"
date: TBD
description: "An agent that writes its own database lookups will name the same thing differently every run. Moving the lookup into a tool in watsonx Orchestrate cut the calls and kept answers grounded. Here's the code and the numbers."
tags: [agentic-ai, rag, watsonx, context, architecture]
featured: false
readTime: 10
---

<!-- DRAFT. [DATA] marks where measurements go. Fill in after the Orchestrate evaluation runs (see README.md). -->

In [part 2](/writing/TBD-part-2-slug) the agent was lost in a codebase. This time it's lost in a database, and the stakes are a bit higher: a coding agent that wanders eventually reads the right file, but an agent that can't find its data will often just answer anyway.

The example is an agent I built in watsonx Orchestrate that writes post-race debriefs for Formula 1: who won, how the race unfolded, and a spotlight on one driver. Race data comes from the OpenF1 API, and finished debriefs are stored in AstraDB so the same race doesn't get rebuilt from scratch every time someone asks about it. The model is GPT-oss-120b.

---

## The baseline: let the LLM figure it out

The first version did what most Orchestrate agents connected to a data store do. No tools: the AstraDB collection was attached as a generic knowledge base, and the model decided what to search for. Every question became a search the model phrased itself, and whatever came back was what it had to answer from.

[DATA: sample trace from the baseline — the question, the searches the model ran, what came back, and the answer.]

Two things went wrong with that, and they're the two halves of the library problem.

The first is that the model doesn't know how the shelves are labelled. A user asks about "Monza," and the model searches for Monza. Whether that finds the Italian Grand Prix debrief depends on whether the right words happen to be close enough in the documents, and when they aren't, the model rephrases and tries again. Each attempt is another call, and when the attempts run out it answers with what it has.

The second is that a knowledge base built for open-ended questions has no idea that "the 2025 Italian Grand Prix, focused on Hamilton" is a request for exactly one document. It hands back the chunks that look most similar, which might be the right race, a different year's race at the same track, or a different driver's spotlight. The model gets something that looks plausible, and plausible is how you end up with a confident debrief about the wrong race.

---

## Getting the address right

So I took the lookup away from the model and gave it tools instead. Even then, my first version taught me something: the tools took a race name, and the model passed the same race as `monza` on one run, `italian` on the next and `italian grand prix` on the one after. All three are correct. They're also three different keys, so every run after the first missed the cache, rebuilt the debrief from the API, and stored another copy under another name.

That's the library problem in its purest form. The book is on the shelf. The model just keeps writing a slightly different call number on the slip.

It shows up the same way with drivers: "Lewis Hamilton," "Hamilton" and "HAM" are the same person to you and me, and three different strings to a lookup.

---

## The guided version: tools that already know the address

Instead of a knowledge base it can search however it likes, the agent gets two tools with typed arguments:

- `f1_cache_get(year, grand_prix, driver, session_type)` returns a hit with the stored debrief, or a miss.
- `f1_cache_put(debrief, year, grand_prix, driver, session_type)` stores a finished debrief under the same key.

The model's job shrinks to filling in four fields from the user's question. Everything about *how* to find the record — normalizing names, building the key, deciding what's worth caching at all — lives in code.

The heart of it is a canonical key. Every name the model might reasonably use for a race maps to one token:

```python
# Canonical Grand Prix token -> names the LLM may pass for it (country, demonym, city, circuit, GP name).
# Without this the same race produced a different key per run ('monza', 'italian', 'italian grand prix').
_GP_ALIASES = {
    "italy": ["italian", "monza"],
    "great britain": ["britain", "british", "uk", "united kingdom", "england", "silverstone"],
    "belgium": ["belgian", "spa", "spa francorchamps"],
    "united states": ["usa", "us", "american", "austin", "cota", "circuit of the americas"],
    # ...one entry per Grand Prix on the calendar
}

# Driver acronyms are stable across seasons (car numbers are not, so they are not mapped).
_DRIVER_ACRONYMS = {"ver": "verstappen", "ham": "hamilton", "lec": "leclerc", "nor": "norris"}  # ...

def _cache_key(year: int, grand_prix: str, driver: str, session_type: str) -> str:
    """Canonical key, or '' when the request is not cacheable (open-ended 'latest' / year 0)."""
    if not year or _clean(grand_prix) in ("", "latest", "last", "most recent", "recent"):
        return ""
    st = "sprint" if "sprint" in (session_type or "").lower() else "race"
    return f"{year}|{_canon_gp(grand_prix)}|{st}|{_canon_driver(driver)}"
```

"Monza," "Italian GP" and "the Italian Grand Prix" all become `2026|italy|race|hamilton`. The model can phrase it however it likes. The tool knows the section and the row.

The lookup itself is then about as boring as a database call gets: a single `findOne` by `_id`. No similarity search, no top-k to tune, no ranking to second-guess. The same AstraDB that served fuzzy matches as a knowledge base now returns exactly one document or none:

```python
@tool(name="f1_cache_get", permission=ToolPermission.READ_ONLY, expected_credentials=_CREDS,
      description="Look up a previously built F1 post-race debrief in the AstraDB cache by year, Grand Prix, driver "
                  "and session type. Returns hit=true with the cached debrief, or hit=false when it must be built.")
def cache_get(year: int = 0, grand_prix: str = "latest", driver: str = "", session_type: str = "Race") -> CacheLookup:
    key = _cache_key(year, grand_prix, driver, session_type)
    if not key:
        return CacheLookup()
    try:
        doc = _astra({"findOne": {"filter": {"_id": key}}}).get("data", {}).get("document")
        if doc and doc.get("debrief"):
            return CacheLookup(hit=True, cache_key=key, debrief=RaceDebrief(**doc["debrief"]))
    except Exception:
        pass  # a cache outage must not fail the request: treat as a miss
    return CacheLookup(cache_key=key)
```

A few decisions in there that the model no longer has to make, and so can no longer get wrong:

- **What's cacheable.** "The latest race" changes over time, so it's never cached. Only a specific year and Grand Prix are.
- **What goes in the key.** The spotlighted driver is part of it, because the debrief text depends on who it's about.
- **What a failure means.** If AstraDB is down, the lookup is a miss and the request carries on. It never turns into an error the model has to reason its way around.

---

## When the tool doesn't have the answer

A catalogue that only works for books already on the shelf isn't much use, so the miss path matters as much as the hit.

The order of operations lives in an Orchestrate flow, not in the model's judgement: call `f1_cache_get` first. On a hit, return the stored debrief and skip every OpenF1 call. On a miss, run the normal chain against the OpenF1 API to build the debrief, then call `f1_cache_put` so the next person who asks gets a hit.

So the fallback isn't "the model goes looking." It's a fixed path to the source of truth, and the result is filed in the right place on the way back. The library gets a little more complete with every miss.

---

## The experiment

- **Platform:** watsonx Orchestrate, model GPT-oss-120b
- **Data:** F1 race data from the OpenF1 API, debriefs stored in AstraDB
- **Baseline:** no tools; the AstraDB collection attached as a generic Orchestrate knowledge base, with the model phrasing its own searches
- **Guided:** `f1_cache_get` / `f1_cache_put` with canonical keys, and the get → build → put flow
- **Questions:** [DATA: N questions, e.g. the same races asked several ways — "Monza 2025," "the 2025 Italian GP," "how did HAM do at Monza last year" — plus races not yet cached]
- **Evaluation:** Orchestrate's evaluation framework [DATA: which metrics — e.g. tool-call accuracy, answer correctness/faithfulness against reference answers, journey success]

---

## Results

[DATA: table]

| Setup | LLM calls / question | Searches or lookups / question | Latency | Right race & driver | Answer quality |
|---|---|---|---|---|---|
| Knowledge base, LLM searches | | | | | |
| Guided tools | | | | | |

[DATA: headline — e.g. calls per question, and hit rate on repeat questions phrased differently.]

[DATA: one question side by side — the baseline's answer and trace vs. the guided answer and trace.]

[DATA: any hallucinations the evaluation caught in the baseline, and whether they came from weak or missing retrieval.]

---

## What it cost

Less than I expected. Writing the tools took about 10–15 minutes with LLM code generation, and most of that was the alias table, which is exactly the kind of tedious, well-defined work code generation is good at.

And I didn't give up flexibility. The model still decides *which* race and *which* driver the user means; it just doesn't decide how that turns into a lookup. Anything the cache can't answer goes down the miss path to the live API, so the agent can still answer anything it could before. It just stops paying for the same answer twice.

---

## Closing the series

The per-folder `AGENTS.md` files in part 2 and the lookup tools here look like different things. One is markdown, the other is Python. But they're the same move: take the knowledge of *where things are* out of the model's head, where it has to be rebuilt every session by trial and error, and put it somewhere outside the model that's written once and gets it right every time.

The model is good at understanding what the user wants. Let it do that. Then don't let it aimlessly walk around the library. Tell it which section and which row it needs to go to.
