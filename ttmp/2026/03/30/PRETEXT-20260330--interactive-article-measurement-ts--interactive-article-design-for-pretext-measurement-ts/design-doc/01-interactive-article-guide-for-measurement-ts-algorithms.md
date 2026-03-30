---
Title: Interactive article guide for measurement.ts algorithms
Ticket: PRETEXT-20260330--interactive-article-measurement-ts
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
      Note: Public architecture framing for prepare() and layout()
    - Path: RESEARCH.md
      Note: Historical rationale for measurement-stage design choices and emoji correction
    - Path: pages/demos/editorial-engine.ts
      Note: Long-form prose that frames the cost and importance of DOM-free measurement
    - Path: pages/demos/explorer.html
      Note: Current article-like framing and measurement section structure
    - Path: pages/demos/explorer.ts
      Note: Existing measurement bars demo seed and rendering patterns
    - Path: src/layout.ts
      Note: Shows how measurement integrates into prepare() and prepared width arrays
    - Path: src/measurement.ts
      Note: Primary algorithm source for canvas measurement
ExternalSources: []
Summary: Detailed writer and UX brief for an interactive article that explains how src/measurement.ts turns semantic segments into browser-grounded cached widths.
LastUpdated: 2026-03-30T08:38:38.791763225-04:00
WhatFor: Guide the UX and writing team in designing an interactive technical article and demo sequence around Pretext's measurement pipeline.
WhenToUse: Use when planning article structure, visual explanations, or demo interactions that explain canvas measurement, caches, engine profiles, emoji correction, and grapheme-derived widths in src/measurement.ts.
---


# Interactive article guide for measurement.ts algorithms

## Executive Summary

This ticket should produce an interactive article that explains the second half of Pretext's preparation phase: how `measurement.ts` turns the semantic segments produced by `analysis.ts` into cached width facts that later power DOM-free layout. The article should explain a specific architectural choice: use the browser's font engine through canvas as ground truth, keep the expensive work in `prepare()`, and leave `layout()` with only arithmetic.

The correct framing for the UX/writer team is not "canvas measurement is neat." It is "canvas measurement gives us a cheap, browser-grounded width oracle that can be cached and corrected." The article should walk readers from the problem of DOM reflow, through the metric cache, to the smaller corrective systems that make the measurements useful across browsers: engine profiles, emoji correction, and breakable grapheme or prefix widths.

The current explorer demo already contains a minimal measurement bars module in [`pages/demos/explorer.ts:199-244`](../../../../../../pages/demos/explorer.ts), and the public framing appears in [`README.md:22-44`](../../../../../../README.md), [`src/layout.ts:1-33`](../../../../../../src/layout.ts), and [`pages/demos/explorer.html:498-529`](../../../../../../pages/demos/explorer.html). What is missing is a detailed article-production map. This document supplies that map.

## Problem Statement

The browser makes final line layout expensive to inspect because DOM measurement is coupled to layout reflow. Pretext's response is to separate the work:

- `analysis.ts` figures out what the units of text are.
- `measurement.ts` asks the browser's font engine how wide those units are.
- `layout()` later consumes those cached widths without touching canvas or DOM again.

The article needs to explain why that second step is more subtle than "call `measureText` on every word." The current implementation includes several layers:

- a font-keyed metric cache,
- browser/runtime profile flags,
- emoji discrepancy correction,
- grapheme-level width derivation for overflow wrapping,
- prefix-width derivation for browser-specific break behavior,
- and a clear error boundary when no measurement backend exists.

If the article skips those details, the reader is left with an oversimplified picture. If it drowns in them, the reader loses the architectural point. This guide is meant to keep the article precise and navigable.

## Audience And Deliverables

Primary audience for the article:

- frontend engineers frustrated by DOM reflow costs,
- design engineers interested in real-time editorial layout,
- and technically literate readers who want to understand how Pretext uses browser measurement without depending on browser layout.

Primary audience for this guide:

- UX designers shaping the visual explanation,
- technical writers building the prose structure,
- and engineers implementing the article demos.

Expected deliverables from the article team:

1. One long-form interactive article focused on `measurement.ts`.
2. Live demos for cold vs warm cache behavior, width bars, emoji correction, and breakable sub-widths.
3. Clear explanation of what measurement guarantees and what it does not.
4. A smooth bridge from the analysis article into the line-break and layout articles or demos.

## Scope

In scope:

- canvas context acquisition in [`src/measurement.ts:27-40`](../../../../../../src/measurement.ts),
- segment metric caching in [`src/measurement.ts:43-63`](../../../../../../src/measurement.ts),
- engine profile selection in [`src/measurement.ts:65-101`](../../../../../../src/measurement.ts),
- font parsing and grapheme segmentation in [`src/measurement.ts:103-121`](../../../../../../src/measurement.ts),
- emoji correction in [`src/measurement.ts:123-172`](../../../../../../src/measurement.ts),
- grapheme widths and prefix widths in [`src/measurement.ts:174-212`](../../../../../../src/measurement.ts),
- and the handoff into prepared state assembly in [`src/layout.ts:191-260`](../../../../../../src/layout.ts).

Out of scope:

- exhaustive line-breaking behavior in `src/line-break.ts`,
- server-side measurement backends beyond brief architectural mention,
- full browser benchmark methodology,
- and the AssemblyScript port.

## System Context

The measurement story is already present across several files:

- Public API and value proposition in [`README.md:22-44`](../../../../../../README.md).
- Architecture rationale in [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md).
- Measurement-specific discoveries in [`RESEARCH.md:136-145`](../../../../../../RESEARCH.md).
- Measurement integration in [`src/layout.ts:191-260`](../../../../../../src/layout.ts).
- A minimal live measurement demo in [`pages/demos/explorer.ts:199-244`](../../../../../../pages/demos/explorer.ts).

The core pipeline the article should animate is:

```text
semantic segments
  -> choose measurement backend (canvas or offscreen canvas)
  -> lookup or populate font-specific segment cache
  -> optionally apply browser-specific correction layers
  -> derive grapheme and prefix widths for breakable runs
  -> return cached prepared widths for layout()
```

## Current-State Architecture

### Core Measurement Types

`measurement.ts` is built around two key concepts:

1. `SegmentMetrics`
2. `EngineProfile`

They are declared in [`src/measurement.ts:3-16`](../../../../../../src/measurement.ts).

`SegmentMetrics` holds width and lazily added facts about a segment:

- `width`
- `containsCJK`
- `emojiCount`
- `graphemeWidths`
- `graphemePrefixWidths`

`EngineProfile` captures a small set of browser/runtime-specific switches:

- `lineFitEpsilon`
- `carryCJKAfterClosingQuote`
- `preferPrefixWidthsForBreakableRuns`
- `preferEarlySoftHyphenBreak`

Important editorial point:

- the engine profile is not a giant compatibility matrix,
- it is a compact set of observed behavioral toggles that other phases can consult.

### Why A Font-Keyed Cache Exists

The main cache is `Map<font, Map<segment, SegmentMetrics>>` in [`src/measurement.ts:18-25`](../../../../../../src/measurement.ts). This is central to the article because it explains why `prepare()` is a one-time cost rather than a per-layout cost.

Use this diagram:

```text
"16px Inter"
  -> "Hello,"  => { width: 42.1, ... }
  -> "world"   => { width: 38.4, ... }
  -> "🚀"      => { width: 16.0, emojiCount: 1, ... }

"16px Georgia"
  -> "Hello,"  => { width: 44.7, ... }
```

The key idea for the writer:

- widths are font-dependent,
- repeated segments across texts should reuse measured facts,
- and later derived facts such as grapheme widths also belong in the same metrics object.

## Detailed Algorithm Walkthrough

### Stage 1: Acquire A Measurement Context

`getMeasureContext()` in [`src/measurement.ts:27-40`](../../../../../../src/measurement.ts) chooses:

- `OffscreenCanvas` when available,
- otherwise a normal DOM canvas,
- otherwise throws an error.

This is a good place to explain the runtime contract. Pretext is browser-grounded. It is not doing font shaping itself. It depends on a browser canvas implementation or equivalent environment support.

Recommended article scene:

- An illustrated "backend selector" card.
- Show the three branches:
  - offscreen canvas,
  - DOM canvas,
  - failure state.

The prose should emphasize that this is still avoiding DOM layout, even when it uses a DOM-created canvas.

### Stage 2: Resolve A Font-Specific Cache

`getSegmentMetricCache()` and `getSegmentMetrics()` in [`src/measurement.ts:43-63`](../../../../../../src/measurement.ts) populate the main cache lazily.

The writer should describe the sequence precisely:

1. Set the context font elsewhere through `getFontMeasurementState()`.
2. Resolve the inner cache for the current font string.
3. Look up the exact segment string.
4. If absent, call `measureText()`.
5. Store both the raw width and cheap derived facts such as `containsCJK`.

The most important line to preserve from an architecture perspective is that the first measurement of a given segment is expensive relative to the hot path, but every later use becomes a cache hit.

Suggested interactive module:

- Text presets with repeated tokens.
- Toggle between cold cache and warm cache.
- Animated counters:
  - cache hits,
  - cache misses,
  - measured unique segments,
  - reused segments.

### Stage 3: Determine The Engine Profile

`getEngineProfile()` in [`src/measurement.ts:65-101`](../../../../../../src/measurement.ts) uses runtime environment checks to set a small set of booleans and tolerances.

Important article nuance:

- some profile flags influence analysis or later line breaking,
- but they live in `measurement.ts` because they are runtime or browser facts,
- not intrinsic text facts.

The writer should call out two especially important values:

- `lineFitEpsilon`
- `preferPrefixWidthsForBreakableRuns`

This helps the reader understand that measurement is not merely "collect widths." It is also where browser-grounded behavior enters the prepared state.

### Stage 4: Parse Font Size And Decide Emoji Correction

`parseFontSize()` and `textMayContainEmoji()` prepare for the emoji-correction path in [`src/measurement.ts:103-121`](../../../../../../src/measurement.ts). The emoji detection is intentionally cheap and conservative.

The article should explain this as a gate:

- if text likely contains no emoji, skip the correction path,
- otherwise compute or reuse a per-font correction amount.

This is a strong candidate for a dedicated callout box because it illustrates the overall philosophy of the repo:

- measure against the browser's font engine,
- compare against real browser rendering only where necessary,
- cache the correction,
- keep the hot path clean.

### Stage 5: Emoji Correction

`getEmojiCorrection()` in [`src/measurement.ts:123-151`](../../../../../../src/measurement.ts) is one of the best article-worthy details in the whole repo. It is concrete, surprising, and easy to visualize.

Observed behavior from the repo research:

- Chrome and Firefox on macOS can measure emoji wider in canvas than in DOM at small sizes.
- Safari does not share the same discrepancy in the same way.

The algorithm:

1. Measure a representative emoji in canvas.
2. If its width looks suspiciously larger than the font size, and DOM is available:
3. Measure that same emoji in a hidden DOM span once.
4. Cache the difference as a per-font correction.
5. Later subtract `emojiCount * correction` from affected segment widths.

This should become a flagship interactive demo. Suggested UI:

- side-by-side ruler cards:
  - canvas width,
  - DOM width,
  - correction delta.
- slider for font size.
- browser note showing why the correction is conditional.

Suggested diagram:

```text
segment width from canvas
  - (emoji count * cached correction)
  = corrected width used by prepare()
```

### Stage 6: Derive Grapheme Widths

`getSegmentGraphemeWidths()` in [`src/measurement.ts:174-191`](../../../../../../src/measurement.ts) splits a segment into graphemes and measures each grapheme width, reusing the same metrics cache.

This exists because the line breaker may need to break inside a word-like segment at grapheme boundaries when widths get very narrow under the repo's supported `overflow-wrap: break-word` behavior. The article should connect this to the public caveat text in [`README.md:130-140`](../../../../../../README.md).

This is a good scene for showing that a segment can have multiple measurement layers:

- whole-segment width,
- grapheme widths,
- prefix widths.

### Stage 7: Derive Prefix Widths

`getSegmentGraphemePrefixWidths()` in [`src/measurement.ts:193-212`](../../../../../../src/measurement.ts) measures cumulative prefixes rather than individual grapheme increments. Safari-related logic can prefer these prefix widths because cumulative prefix measurement sometimes better matches browser break behavior than summing separate grapheme widths.

This is an important subtlety for the article because it shows the engine is not naive about additive measurement error.

Suggested comparison scene:

- display grapheme widths as separate bars,
- display prefix widths as staircase bars,
- then explain which browsers prefer which representation and why.

### Stage 8: Assemble Font Measurement State

`getFontMeasurementState()` in [`src/measurement.ts:214-225`](../../../../../../src/measurement.ts) sets `ctx.font`, resolves the cache, parses font size, and gets emoji correction when necessary.

The writer should present this as the "session setup" for measuring a prepared text:

- choose the font,
- load the relevant cache,
- prepare any correction data,
- then let `src/layout.ts` measure the actual analysis segments.

That handoff happens in [`src/layout.ts:196-205`](../../../../../../src/layout.ts).

## Pseudocode

The article should include a simplified pseudocode block like this:

```ts
function measurePreparedAnalysis(analysis, font) {
  const engineProfile = getEngineProfile()
  const { cache, emojiCorrection } = getFontMeasurementState(
    font,
    textMayContainEmoji(analysis.normalized),
  )

  const widths = []
  const breakableWidths = []
  const breakablePrefixWidths = []

  for (const segment of analysis.segments) {
    const metrics = getSegmentMetrics(segment.text, cache)
    const width = getCorrectedSegmentWidth(segment.text, metrics, emojiCorrection)

    widths.push(width)

    if (segmentCanBreakAtGraphemeBoundaries(segment)) {
      breakableWidths.push(getSegmentGraphemeWidths(segment.text, metrics, cache, emojiCorrection))
      breakablePrefixWidths.push(getSegmentGraphemePrefixWidths(segment.text, metrics, cache, emojiCorrection))
    } else {
      breakableWidths.push(null)
      breakablePrefixWidths.push(null)
    }
  }

  return { widths, breakableWidths, breakablePrefixWidths, engineProfile }
}
```

## Article Narrative Structure

Recommended article flow:

1. Re-establish the cost of DOM measurement.
   - Use the problem framing from the explorer page and editorial engine prose.

2. Introduce canvas as the browser-grounded but layout-free oracle.
   - Cite the high-level architecture from `README.md` and `src/layout.ts`.

3. Show the cache.
   - Make the font-keyed cache visible and intuitive.

4. Show the correction layers.
   - Engine profile.
   - Emoji discrepancy.
   - Grapheme and prefix widths.

5. Show the resulting prepared arrays.
   - Whole-segment widths.
   - Breakable widths.
   - Why later layout can now be arithmetic-only.

6. Bridge to line breaking.
   - These widths are the facts the line breaker consumes.

## UX Design Guidance

### Visual Grammar

This article should feel more "instrument panel" than "token explorer." Measurement is numeric and should look numeric.

Recommended primitives:

- ruler visuals,
- bar charts for widths,
- cache cards or key-value slots,
- stage-based diagrams,
- small browser-profile badges,
- and animated hit or miss counters.

Keep measurement visuals consistent with segment colors from the analysis article, but add a stronger numeric layer:

- segment chip color = semantic kind,
- bar height or length = measured width,
- badges = correction or profile metadata.

### Suggested Demo Modules

Module A: Why canvas, not DOM

- Small benchmark or explanatory animation showing DOM measurement causing reflow versus canvas measurement staying outside layout.
- The current explorer problem section in [`pages/demos/explorer.html:455-495`](../../../../../../pages/demos/explorer.html) can be reused as the entry point.

Module B: Width bars by segment

- Extend the existing bars from [`pages/demos/explorer.ts:205-244`](../../../../../../pages/demos/explorer.ts).
- Add toggles for:
  - raw width,
  - corrected width,
  - grapheme breakdown,
  - prefix breakdown.

Module C: Cache warm-up

- Animated first-run vs second-run comparison.
- Show identical segments being reused across multiple text blocks.

Module D: Emoji correction microscope

- Use a small emoji-heavy preset.
- Show canvas width, DOM width, correction delta, and corrected segment result.

Module E: Prefix widths vs grapheme widths

- Explain why one browser may prefer cumulative prefix facts for narrow line fitting.

## Technical Implementation Guide For The Demo Team

### Reuse Existing Entry Points

Relevant current files:

- [`pages/demos/explorer.ts:199-244`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html:498-529`](../../../../../../pages/demos/explorer.html)
- [`src/measurement.ts:1-231`](../../../../../../src/measurement.ts)

The current explorer measurement demo only uses `prepared.widths`. For the article, the implementation should expose a richer presentation model. That does not require changing the library's public API if the demo is willing to read private internals or recreate a presentation-only trace.

### Proposed Demo Data Flow

Recommended presentation-layer types:

```ts
type MeasurementExplainSegment = {
  text: string
  kind: string
  rawWidth: number
  correctedWidth: number
  emojiCount: number
  graphemeWidths: number[] | null
  graphemePrefixWidths: number[] | null
}

type MeasurementExplainState = {
  font: string
  engineProfile: {
    lineFitEpsilon: number
    preferPrefixWidthsForBreakableRuns: boolean
    preferEarlySoftHyphenBreak: boolean
    carryCJKAfterClosingQuote: boolean
  }
  emojiCorrection: number
  cacheSize: number
  segments: MeasurementExplainSegment[]
}
```

Recommended implementation approaches:

1. Presentation helper inside `pages/demos/` that imports private functions from `src/measurement.ts`.
2. Small debug-only exports added to `src/measurement.ts`.
3. Presentation-layer reimplementation that mirrors the measurement stages.

Option 1 is the fastest for article work. Option 2 is cleaner if the repo owner wants explicit debug surfaces. Option 3 is safest for library encapsulation but duplicates logic.

### Demo State Model

Recommended state:

```ts
type ArticleMeasurementState = {
  input: string
  font: string
  preset: string
  showRawWidths: boolean
  showCorrectedWidths: boolean
  showGraphemes: boolean
  selectedSegmentIndex: number | null
}
```

Derived state:

- `prepared = prepareWithSegments(input, font)`
- `measurementTrace = explainMeasurement(prepared, font)`
- `cacheMetrics`
- `selectedSegmentBreakdown`

### Performance Constraints

The article demo can do extra inspection work, but it should not distort the actual product claim:

- do not put DOM measurement into the normal measurement path except when explicitly demonstrating emoji correction,
- do not imply that `layout()` calls canvas per resize,
- and do not benchmark the explainer code as if it were the library hot path.

## Copy Guidance For The Writer

Preferred phrasing:

- "browser-grounded width oracle"
- "font-keyed metric cache"
- "corrected width"
- "derived grapheme facts"
- "keep layout arithmetic-only"

Avoid:

- "font rendering engine"
- "perfect canvas parity everywhere"
- "DOM-free in every possible environment"
- "one width is enough for all browsers"

Important nuance:

- canvas is used because it talks to the browser's font engine without invoking DOM layout,
- but the repo still includes small correction layers because "same engine" does not mean "same observable result" in every case.

## Risks And Editorial Pitfalls

1. Oversimplifying to "canvas equals DOM."
   - The emoji correction path exists precisely because that is not always true in practice.

2. Confusing cache scope.
   - The cache is keyed by font and segment, not by paragraph alone.

3. Explaining engine profiles as arbitrary switches.
   - They should be framed as compact responses to observed browser behavior.

4. Skipping grapheme and prefix widths.
   - That would make the later line-break story feel magical.

5. Forgetting the architectural payoff.
   - Every detail here exists to keep `layout()` cheap.

## Proposed Implementation Plan

1. Expand the current width-bars demo into a measurement instrument panel.
2. Add a cold or warm cache scene.
3. Add an emoji correction scene with explicit DOM-vs-canvas comparison.
4. Add grapheme and prefix width breakdown views for selected segments.
5. End the article by showing the prepared arrays that feed the line breaker.

## Testing And Review Strategy

For article implementation review:

1. Verify that demo widths match current `prepareWithSegments()` outputs.
2. Confirm that cache counters behave consistently across repeated runs.
3. Check that the emoji correction demo only claims behavior the repo actually implements.
4. Review browser wording against the current research log.
5. Ensure the article aligns with the public architecture in [`README.md:22-44`](../../../../../../README.md) and [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md).

## File Reference Map

Primary source files:

- [`src/measurement.ts:1-231`](../../../../../../src/measurement.ts)
- [`src/layout.ts:1-33`](../../../../../../src/layout.ts)
- [`src/layout.ts:191-260`](../../../../../../src/layout.ts)
- [`pages/demos/explorer.ts:199-244`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html:498-529`](../../../../../../pages/demos/explorer.html)

Secondary context files:

- [`README.md:22-44`](../../../../../../README.md)
- [`README.md:130-140`](../../../../../../README.md)
- [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md)
- [`RESEARCH.md:136-145`](../../../../../../RESEARCH.md)
- [`pages/demos/editorial-engine.ts:172-230`](../../../../../../pages/demos/editorial-engine.ts)

## Open Questions

1. Should the measurement article expose internal cache sizes directly, or simulate them at the presentation layer?
2. Should the emoji correction demo be isolated as a separate scene so the main story remains simple?
3. Do we want a browser switcher mockup in the article, or is static explanatory prose enough for engine-profile nuance?
4. Is it worth adding a developer-only debug mode in the repo to expose measurement traces for future articles and demos?

## References

- [`src/measurement.ts`](../../../../../../src/measurement.ts)
- [`src/layout.ts`](../../../../../../src/layout.ts)
- [`pages/demos/explorer.ts`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html`](../../../../../../pages/demos/explorer.html)
- [`README.md`](../../../../../../README.md)
- [`RESEARCH.md`](../../../../../../RESEARCH.md)
