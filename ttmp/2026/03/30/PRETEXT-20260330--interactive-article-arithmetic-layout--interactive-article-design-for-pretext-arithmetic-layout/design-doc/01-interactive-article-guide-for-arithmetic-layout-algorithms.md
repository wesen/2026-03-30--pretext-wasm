---
Title: Interactive article guide for arithmetic layout algorithms
Ticket: PRETEXT-20260330--interactive-article-arithmetic-layout
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: design-doc
Intent: long-term
Owners: []
RelatedFiles:
    - Path: README.md
      Note: Public API and product framing for layout()
    - Path: RESEARCH.md
      Note: Historical rationale for keeping layout arithmetic-only and out of the measurement path
    - Path: pages/demos/dynamic-layout.ts
      Note: Real consumer of layoutNextLine and walkLineRanges for variable-width editorial flow
    - Path: pages/demos/editorial-engine.ts
      Note: Long-form prose explaining why arithmetic layout unlocks new UI capabilities
    - Path: pages/demos/explorer.html
      Note: Current article-like framing and layout-section structure
    - Path: pages/demos/explorer.ts
      Note: Existing line-breaking
    - Path: src/layout.ts
      Note: Public layout APIs
    - Path: src/line-break.ts
      Note: Core arithmetic line-walking algorithms
ExternalSources: []
Summary: Detailed writer and UX brief for an interactive article that explains Pretext's arithmetic layout engine in src/layout.ts and src/line-break.ts.
LastUpdated: 2026-03-30T09:01:00-04:00
WhatFor: Guide the UX and writing team in designing an interactive technical article and demo sequence around Pretext's resize-hot-path arithmetic layout engine.
WhenToUse: Use when planning article structure, visual explanations, or demo interactions that explain countPreparedLines, walkPreparedLines, layoutNextLine, shrink-wrap, and variable-width flow.
---


# Interactive article guide for arithmetic layout algorithms

## Executive Summary

This ticket should produce an interactive article about the part of Pretext that actually turns cached widths into lines. The first two articles establish the setup: `analysis.ts` produces semantic segments, and `measurement.ts` attaches widths to them. This article explains the payoff. Once the prepared state exists, `layout()` becomes arithmetic over arrays. No canvas. No DOM reads. No string work in the hot path.

For the UX and writing team, the most important framing is that Pretext's layout phase is a small state machine, not a browser clone. It walks left to right, tracks a running line width, remembers the last safe break position, and decides whether to break at a segment boundary, inside a word-like segment, or at a discretionary soft hyphen. The common path is specialized and fast. The richer path handles tabs, preserved spaces, hard-break chunks, paint-vs-fit width differences, and per-line cursor handoff.

The repo already has the outline of this story in the explorer demos and editorial demos. See [`pages/demos/explorer.html:590-747`](../../../../../../pages/demos/explorer.html), [`pages/demos/explorer.ts:246-460`](../../../../../../pages/demos/explorer.ts), and [`pages/demos/dynamic-layout.ts:257-323`](../../../../../../pages/demos/dynamic-layout.ts). What is missing is a proper article-production brief that explains the algorithm families, the state transitions, the visualizations that would make them legible, and the demos that should support the narrative. This document is that brief.

## Problem Statement

After text has been analyzed and measured, the system still needs to answer the core product question: given `maxWidth`, where do the lines break, how many lines are there, what is the resulting height, and, for the richer APIs, what text and cursor range belongs to each line?

The browser normally answers these questions through DOM layout. Pretext cannot afford that in the resize path. The repo's architecture requires:

- pure arithmetic over cached prepared data,
- no DOM reads and no canvas calls in `layout()`,
- behavior that stays aligned with the targeted CSS-like wrapping model,
- and richer escape hatches for custom rendering without slowing down the basic height API.

The article therefore needs to explain both the product-level claim and the algorithmic details:

1. Why `layout()` can be so fast.
2. How the line walker actually decides where a line ends.
3. Why the engine has a simple path and a general path.
4. How the richer APIs expose line geometry without violating the hot-path constraints.

## Audience And Deliverables

Primary audience for the article:

- frontend engineers who understand rendering cost and want to know how Pretext can be called on every resize,
- design engineers exploring custom layouts, shrink-wrap, and obstacle-aware text flow,
- and technically curious product designers who want a concrete explanation of what "arithmetic layout" means.

Primary audience for this guide:

- UX designers building the visual explanation,
- technical writers shaping the prose,
- and engineers implementing the demos.

Expected deliverables from the article team:

1. One long-form interactive article focused on the arithmetic layout engine.
2. Demo modules for fixed-width line breaking, pending break points, soft hyphens, shrink-wrap, and variable-width flow.
3. A narrative that bridges from prepared arrays to real product capabilities.
4. Supporting visuals that make the state machine understandable without requiring the reader to trace code mentally.

## Scope

In scope:

- `layout()` and the public line-layout APIs in [`src/layout.ts:486-705`](../../../../../../src/layout.ts),
- prepared layout data in [`src/layout.ts:83-155`](../../../../../../src/layout.ts),
- the simple and general line walkers in [`src/line-break.ts:133-655`](../../../../../../src/line-break.ts),
- the line-at-a-time iterator in [`src/line-break.ts:657-1056`](../../../../../../src/line-break.ts),
- and the demos that exercise line breaking, shrink-wrap, and variable-width flow in [`pages/demos/explorer.ts:246-460`](../../../../../../pages/demos/explorer.ts) and [`pages/demos/dynamic-layout.ts:257-323`](../../../../../../pages/demos/dynamic-layout.ts).

Out of scope:

- re-explaining text analysis in depth,
- re-explaining canvas measurement in depth,
- AssemblyScript or WASM porting,
- and full browser benchmark methodology beyond brief context.

## System Context

The core architectural context is spread across a few key files:

- public API framing in [`README.md:20-128`](../../../../../../README.md),
- hot-path philosophy in [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md),
- layout entrypoints and rich-path materialization in [`src/layout.ts:486-705`](../../../../../../src/layout.ts),
- and the actual line-walking logic in [`src/line-break.ts:133-1056`](../../../../../../src/line-break.ts).

The article should present the layout phase as the final stage of a three-step pipeline:

```text
analysis -> measurement -> prepared arrays -> arithmetic layout
```

More detailed version:

```text
prepared.widths
prepared.kinds
prepared.breakableWidths
prepared.breakablePrefixWidths
prepared.lineEndFitAdvances
prepared.lineEndPaintAdvances
prepared.chunks
  -> line walker
  -> line count or line ranges
  -> height, lines, or cursor handoff
```

The central editorial claim is: Pretext does not guess line layout. It reuses prepared width facts to compute it directly and cheaply.

## Current-State Architecture

### Prepared Layout Data

The article should begin with the prepared data structure because the line breaker only makes sense once the reader knows what inputs it consumes. The core fields are in [`src/layout.ts:83-95`](../../../../../../src/layout.ts).

Important fields to explain:

- `widths[]`: segment advances.
- `lineEndFitAdvances[]`: how much width counts for deciding whether the line still fits.
- `lineEndPaintAdvances[]`: how much width is actually painted if the line ends after this segment.
- `kinds[]`: break behavior per segment.
- `breakableWidths[]`: per-grapheme widths for segments that may need to break internally.
- `breakablePrefixWidths[]`: cumulative widths for browser-sensitive break fitting.
- `discretionaryHyphenWidth`: width added when a soft hyphen is chosen as a visible break.
- `tabStopAdvance`: the fixed tab stop size for pre-wrap tab handling.
- `chunks[]`: precompiled ranges that encode hard-break boundaries.

This distinction between fit width and paint width is worth calling out early because it is one of the most non-obvious parts of the design.

Suggested diagram:

```text
segment: " "
  width = 4
  lineEndFitAdvance = 0
  lineEndPaintAdvance = 0

segment: preserved-space
  width = 4
  lineEndFitAdvance = 0
  lineEndPaintAdvance = 4
```

That diagram makes it possible to explain hanging whitespace later without the prose becoming muddy.

### Public Layout APIs

The writer should explain the public APIs as a ladder of increasing power:

1. `layout(prepared, maxWidth, lineHeight)` in [`src/layout.ts:495-500`](../../../../../../src/layout.ts)
   - returns just `lineCount` and `height`
   - specialized for the resize hot path

2. `walkLineRanges(prepared, maxWidth, onLine)` in [`src/layout.ts:667-679`](../../../../../../src/layout.ts)
   - returns widths and cursors without building strings
   - ideal for shrink-wrap and other aggregate geometry work

3. `layoutNextLine(prepared, start, maxWidth)` in [`src/layout.ts:681-689`](../../../../../../src/layout.ts)
   - lets userland route lines one at a time with changing widths

4. `layoutWithLines(prepared, maxWidth, lineHeight)` in [`src/layout.ts:691-705`](../../../../../../src/layout.ts)
   - materializes full line text
   - richer, but intentionally off the hot path

The article should make a clean distinction here:

- the engine core computes line boundaries,
- richer APIs either batch them or materialize them,
- the hot path is the cheapest member of that family.

## Detailed Algorithm Walkthrough

### Stage 1: Choose The Simple Or General Walker

`countPreparedLines()` in [`src/line-break.ts:133-138`](../../../../../../src/line-break.ts) first checks `prepared.simpleLineWalkFastPath`. This is one of the most important article points because it shows that the repo is not using one giant general-purpose walker for every case.

Interpretation:

- common app text can use a specialized simple path,
- richer whitespace and soft-hyphen behavior need the general path,
- all public APIs preserve the same semantics, but the hot path is allowed to be more optimized.

Suggested interactive scene:

- show a prepared text card with a `simple` or `general` badge,
- toggle examples that flip the badge:
  - plain words and spaces,
  - tabs,
  - hard breaks,
  - soft hyphens.

### Stage 2: Normalize The Start Cursor

The richer line-at-a-time API calls `normalizeLineStart()` in [`src/line-break.ts:102-131`](../../../../../../src/line-break.ts). This function is easy to miss, but it matters for article readers because it prevents cursors from starting on ignorable line-leading segments such as collapsible spaces, zero-width breaks, and certain soft-hyphen states.

This is a good detail to explain visually:

- the cursor the user passes is not always the final cursor the engine uses,
- the engine cleans it up so line starts behave sensibly.

Suggested diagram:

```text
incoming cursor -> normalizeLineStart()
  skip leading collapsible break-only segments
  land on first meaningful content in the chunk
```

### Stage 3: Walk Left To Right And Track Running Width

The common mental model for the article should be:

```text
lineW = 0
for each segment:
  if it fits, append it
  if it does not fit, decide where to break
```

That is the correct top-level story for both walkers, and it is visible in the simple walker in [`src/line-break.ts:179-198`](../../../../../../src/line-break.ts) and the general walker in [`src/line-break.ts:569-650`](../../../../../../src/line-break.ts).

The article should visualize these running variables:

- current line width,
- current segment,
- last breakable boundary,
- chosen line end.

This is the point where the article should feel interactive rather than textual. A live tape-head animation over segments would work well.

### Stage 4: Track Pending Break Positions

The "pending break" idea is the key state-machine concept. When the walker sees a breakable segment boundary, it remembers a future-safe line end. In the simple path this is done with `pendingBreakSegmentIndex` and `pendingBreakPaintWidth` in [`src/line-break.ts:222-227`](../../../../../../src/line-break.ts) and [`src/line-break.ts:276-280`](../../../../../../src/line-break.ts). In the general path it becomes richer, tracking fit width, paint width, and break kind in [`src/line-break.ts:400-410`](../../../../../../src/line-break.ts) and [`src/line-break.ts:458-466`](../../../../../../src/line-break.ts).

This deserves a dedicated article scene. Most readers will not naturally infer why the engine stores two widths and a kind for a pending break.

Explanation:

- `fit width` decides whether a break is legal.
- `paint width` decides how wide the rendered line actually is.
- `kind` matters because tabs and soft hyphens have special behavior.

Suggested diagram:

```text
line so far: "hello   "
fit width at break  = width("hello")
paint width at break = width("hello")

line so far: "hello[tab]"
fit width at break  = width("hello")
paint width at break = width("hello" + expanded tab)
```

### Stage 5: Break Inside Overwide Segments

If a segment is wider than `maxWidth` and it has `breakableWidths`, the engine can break inside it at grapheme boundaries. The simple path handles this in [`src/line-break.ts:151-177`](../../../../../../src/line-break.ts) and [`src/line-break.ts:286-316`](../../../../../../src/line-break.ts). The general path handles it in [`src/line-break.ts:468-502`](../../../../../../src/line-break.ts) and [`src/line-break.ts:764-794`](../../../../../../src/line-break.ts).

This is where the article should connect the measurement and layout stories:

- measurement precomputed grapheme widths,
- layout spends them one grapheme at a time only when necessary.

Suggested interactive module:

- one very long word-like segment,
- width slider that crosses the threshold where whole-segment fitting stops,
- visualization of grapheme units being consumed onto lines.

### Stage 6: Handle Soft Hyphens

Soft hyphens are the richest local break decision in the current system. The simple path barely needs to think about them because the fast path excludes many complex states. The general path explicitly models them through:

- `fitSoftHyphenBreak()` in [`src/line-break.ts:68-92`](../../../../../../src/line-break.ts),
- `continueSoftHyphenBreakableSegment()` in [`src/line-break.ts:504-540`](../../../../../../src/line-break.ts),
- and `maybeFinishAtSoftHyphen()` in [`src/line-break.ts:796-835`](../../../../../../src/line-break.ts).

The article should explain the two core cases:

1. Break exactly at the soft hyphen boundary and paint a visible `-`.
2. Fit additional graphemes after the soft hyphen if the browser-like policy allows it.

This is a perfect "decision tree" demo.

### Stage 7: Respect Hard-Break Chunks And Tabs

The general walker iterates over `chunks[]` in [`src/line-break.ts:554-652`](../../../../../../src/line-break.ts). Empty chunks become empty lines. Tabs compute width dynamically from the current line width through `getTabAdvance()` in [`src/line-break.ts:48-54`](../../../../../../src/line-break.ts).

The article should not bury these behaviors in prose. They are exactly the kinds of details a designer or writer might otherwise miss when building demos.

Recommended scene:

- show chunk boxes separated by hard-break markers,
- highlight how tabs expand to the next tab stop based on the current line width,
- show that empty chunks still produce lines.

### Stage 8: Materialize Or Stream Rich Results

The article should end by showing how the engine exposes its decisions:

- `walkPreparedLines()` returns internal line geometry in [`src/line-break.ts:368-655`](../../../../../../src/line-break.ts),
- `layoutNextLineRange()` streams one line at a time in [`src/line-break.ts:657-912`](../../../../../../src/line-break.ts),
- and `layoutWithLines()` plus `buildLineTextFromRange()` materialize text only when needed in [`src/layout.ts:542-705`](../../../../../../src/layout.ts).

This is where the article should frame Pretext's product-facing capabilities:

- exact multiline height,
- shrink-wrap,
- dynamic obstacle flow,
- column handoff,
- and custom rendering.

## Pseudocode

The article should include one simplified pseudocode block for the fixed-width walker:

```ts
function layoutPrepared(prepared, maxWidth) {
  lineW = 0
  pendingBreak = null
  lineCount = 0

  for each segment in prepared:
    segmentWidth = widthForCurrentContext(segment, lineW)

    if lineW + segmentWidth fits:
      append(segment)
      if canBreakAfter(segment):
        pendingBreak = captureBreakState()
      continue

    if currentSegmentCanEndLineAndStillFit(segment):
      emitLineAtCurrentSegment()
      continue

    if pendingBreak exists:
      emitLineAtPendingBreak()
      retry current segment on next line
      continue

    if segment is internally breakable:
      emitCurrentLineIfNeeded()
      consumeGraphemesUntilFull()
      continue

    emitCurrentLine()
    retry current segment on next line
  }

  emitFinalLineIfNeeded()
}
```

And one for variable-width userland flow:

```ts
cursor = { segmentIndex: 0, graphemeIndex: 0 }
for each rowBand:
  width = computeAvailableWidthForRow(rowBand, obstacles)
  line = layoutNextLine(prepared, cursor, width)
  if line is null: break
  placeLine(line, rowBand)
  cursor = line.end
```

## Article Narrative Structure

Recommended narrative:

1. Begin with the product claim.
   - After `prepare()`, the layout phase is arithmetic.

2. Show the prepared arrays.
   - Explain that the line breaker is consuming facts, not raw strings.

3. Introduce the state machine.
   - running width,
   - pending break,
   - emitted line.

4. Walk through line decisions.
   - whole segment,
   - last safe break,
   - internal grapheme break,
   - soft hyphen.

5. Expand to richer APIs.
   - `walkLineRanges`,
   - `layoutNextLine`,
   - `layoutWithLines`.

6. End with real applications.
   - shrink-wrap,
   - obstacle-aware flow,
   - column handoff,
   - exact virtualization.

The visual rhythm should move from microscope to capability:

```text
prepared arrays -> one line decision -> many lines -> product-level layout behaviors
```

## UX Design Guidance

### Visual Grammar

This article should feel like an algorithm visualizer. Unlike the analysis article, which is about semantic transformation, this one is about moving state through time.

Recommended primitives:

- horizontal segment lanes,
- a live width ruler,
- an accumulator bar for `lineW`,
- pending-break markers,
- line emission flashes or step transitions,
- and cursor chips for the rich APIs.

Recommended visual encodings:

- active segment: highlighted border,
- pending break: amber marker,
- emitted line: stable row card,
- current line width: growing bar against `maxWidth`,
- fit width vs paint width: paired bars when relevant.

Avoid:

- static screenshots of code or arrays,
- explanations that skip the pending-break mechanism,
- or product demos without first teaching the core walker.

### Suggested Demo Modules

Module A: Hot-path line walker

- Input text plus width slider.
- Step mode that advances one segment at a time.
- Surface `lineW`, current segment, and pending break.

Module B: Fit width vs paint width

- Example with trailing spaces, preserved spaces, tabs, and soft hyphens.
- Paired widths showing what counts for fit and what actually paints.

Module C: Overwide word breaking

- Single long token with grapheme visualization.
- Narrow widths that force internal breaks.

Module D: Soft hyphen decision tree

- Slider crossing the threshold where the visible hyphen appears.
- Optional "prefer early soft hyphen break" browser note.

Module E: Shrink-wrap binary search

- Animate `layout()` calls over varying widths.
- Reuse the current explorer shrink demo concept from [`pages/demos/explorer.ts:381-446`](../../../../../../pages/demos/explorer.ts).

Module F: Variable-width flow

- Obstacle drag demo based on [`pages/demos/dynamic-layout.ts:257-323`](../../../../../../pages/demos/dynamic-layout.ts).
- Show cursor handoff and per-line width computation.

## Technical Implementation Guide For The Demo Team

### Reuse Existing Entry Points

Relevant current files:

- [`src/layout.ts:495-705`](../../../../../../src/layout.ts)
- [`src/line-break.ts:133-1056`](../../../../../../src/line-break.ts)
- [`pages/demos/explorer.ts:246-460`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html:590-747`](../../../../../../pages/demos/explorer.html)
- [`pages/demos/dynamic-layout.ts:257-323`](../../../../../../pages/demos/dynamic-layout.ts)

The explorer already has useful primitives for line breaking, shrink-wrap, and variable-width flow, but they are outcome demos, not explanatory algorithm visualizations. The new article should build an explanation layer on top of those ideas.

### Proposed Presentation-Layer API

Recommended trace types:

```ts
type LayoutTraceStep = {
  index: number
  segmentIndex: number
  graphemeIndex: number
  kind: string
  event: 'append' | 'overflow' | 'emit-line' | 'use-pending-break' | 'break-inside-segment'
  lineWidthBefore: number
  lineWidthAfter: number
  pendingBreakSegmentIndex: number | null
  renderedWidth?: number
}

type LayoutTraceResult = {
  lineCount: number
  lines: Array<{
    text?: string
    width: number
    startSegmentIndex: number
    endSegmentIndex: number
    startGraphemeIndex: number
    endGraphemeIndex: number
  }>
  steps: LayoutTraceStep[]
}

function explainLayout(prepared: PreparedTextWithSegments, maxWidth: number): LayoutTraceResult
```

Implementation guidance:

- Keep this as article-only presentation code in `pages/demos/` unless the repo owner explicitly wants debug exports.
- Do not expand the public library API just to support article instrumentation.
- Prefer mirroring the current walker behavior with a small trace layer over mutating the library core.

### Demo State Model

Recommended state:

```ts
type ArithmeticLayoutArticleState = {
  input: string
  width: number
  mode: 'live' | 'step'
  selectedDemo: 'fixed' | 'paint-vs-fit' | 'soft-hyphen' | 'shrink' | 'variable'
  selectedStep: number
  selectedLineIndex: number | null
}
```

Derived state:

- `prepared = prepareWithSegments(input, font)`
- `layoutResult = layoutWithLines(prepared, width, lineHeight)`
- `trace = explainLayout(prepared, width)`
- `streamedLines = layoutNextLine(...)` for variable-width scenes

### Performance Constraints

The article demos can do extra bookkeeping, but they should not blur the architectural point:

- keep tracing or instrumentation out of the normal library hot path,
- do not imply that `layout()` materializes line strings,
- and do not benchmark the traced demo as if it were the real library cost.

## Copy Guidance For The Writer

Preferred phrasing:

- "arithmetic layout"
- "running line width"
- "pending break position"
- "fit width vs paint width"
- "cursor handoff"
- "hot path vs rich path"

Avoid:

- "simple greedy text wrapper" without qualification,
- "browser layout replica",
- "full typesetting engine",
- "just a binary search trick."

Important nuance:

- the engine is greedy, but not simplistic; it carries explicit state for paint behavior, soft hyphens, and breakable runs,
- and the richer APIs are layered on the same line-boundary decisions rather than being separate layout engines.

## Risks And Editorial Pitfalls

1. Collapsing the story into "it sums widths."
   - That misses pending breaks, grapheme fallback, and paint-vs-fit behavior.

2. Over-explaining every helper name.
   - The reader needs the state-machine concepts more than the full function list.

3. Skipping the simple/general path distinction.
   - That hides an important performance design decision.

4. Forgetting the product connection.
   - Shrink-wrap and obstacle flow are what make the arithmetic story land.

5. Treating `layoutWithLines()` as the core hot path.
   - It is intentionally not.

## Proposed Implementation Plan

1. Build a fixed-width line-walker explainer around a trace model.
2. Add a dedicated fit-vs-paint scene.
3. Add a soft-hyphen scene that reveals the decision path.
4. Reuse the existing shrink-wrap demo as the "call layout repeatedly" capability proof.
5. Reuse the dynamic-layout demo as the variable-width `layoutNextLine()` proof.
6. End with a concise comparison of `layout()`, `walkLineRanges()`, `layoutNextLine()`, and `layoutWithLines()`.

## Testing And Review Strategy

For article implementation review:

1. Verify that traced decisions match real `layoutWithLines()` or `layoutNextLine()` outputs.
2. Confirm that rich-path scenes do not imply those APIs are the hot path.
3. Check fit-vs-paint examples against actual whitespace and soft-hyphen behavior.
4. Review shrink-wrap scenes to ensure they preserve line count correctly.
5. Sanity-check variable-width demos against the current dynamic-layout code path.

## File Reference Map

Primary source files:

- [`src/layout.ts:83-155`](../../../../../../src/layout.ts)
- [`src/layout.ts:486-705`](../../../../../../src/layout.ts)
- [`src/line-break.ts:133-655`](../../../../../../src/line-break.ts)
- [`src/line-break.ts:657-1056`](../../../../../../src/line-break.ts)
- [`pages/demos/explorer.ts:246-460`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html:590-747`](../../../../../../pages/demos/explorer.html)

Secondary context files:

- [`README.md:20-128`](../../../../../../README.md)
- [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md)
- [`RESEARCH.md:161-173`](../../../../../../RESEARCH.md)
- [`pages/demos/dynamic-layout.ts:257-323`](../../../../../../pages/demos/dynamic-layout.ts)
- [`pages/demos/editorial-engine.ts:188-218`](../../../../../../pages/demos/editorial-engine.ts)

## Open Questions

1. Should the article include a live "simple vs general path" badge so readers see when complexity turns on?
2. Is it worth building a dedicated fit-vs-paint visualization, or can that live inside the main stepper?
3. Should shrink-wrap be presented as a separate article section or as a short capability vignette after the main walker story?
4. Do we want a developer-only trace helper in the repo for future educational demos, or should article code keep its own mirrored instrumentation?

## References

- [`src/layout.ts`](../../../../../../src/layout.ts)
- [`src/line-break.ts`](../../../../../../src/line-break.ts)
- [`pages/demos/explorer.ts`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html`](../../../../../../pages/demos/explorer.html)
- [`pages/demos/dynamic-layout.ts`](../../../../../../pages/demos/dynamic-layout.ts)
- [`README.md`](../../../../../../README.md)
- [`RESEARCH.md`](../../../../../../RESEARCH.md)
