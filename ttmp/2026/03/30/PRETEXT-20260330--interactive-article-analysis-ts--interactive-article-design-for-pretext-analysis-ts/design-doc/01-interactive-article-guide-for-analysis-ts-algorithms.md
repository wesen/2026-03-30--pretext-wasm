---
Title: Interactive article guide for analysis.ts algorithms
Ticket: PRETEXT-20260330--interactive-article-analysis-ts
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
      Note: Historical rationale for analysis-stage design choices
    - Path: pages/demos/explorer.html
      Note: Current article-like framing and analysis section structure
    - Path: pages/demos/explorer.ts
      Note: Existing interactive analysis demo seed and rendering patterns
    - Path: src/analysis.ts
      Note: Primary algorithm source for normalization
    - Path: src/layout.ts
      Note: Shows how analysis feeds prepare() and prepared state assembly
ExternalSources: []
Summary: Detailed writer and UX brief for an interactive article that explains how src/analysis.ts turns raw text into a browser-like semantic segment stream for Pretext.
LastUpdated: 2026-03-30T08:38:38.741766588-04:00
WhatFor: Guide the UX and writing team in designing an interactive technical article and demo sequence around Pretext's analysis pipeline.
WhenToUse: Use when planning article structure, visual explanations, or demo interactions that explain normalization, segmentation, break kinds, and merge passes in src/analysis.ts.
---


# Interactive article guide for analysis.ts algorithms

## Executive Summary

This ticket should produce an interactive article that explains the first half of Pretext's two-phase pipeline: the transformation from raw user text into a semantic stream that the layout engine can measure and break quickly. The article is not about typography in the abstract. It is about a very specific engineering move: front-loading language-aware analysis into `prepare()` so that `layout()` can stay arithmetic-only on resize.

For the UX and writing team, the central framing is: `analysis.ts` converts plain strings into engine concepts. The audience should be able to type text such as URLs, Arabic punctuation clusters, CJK punctuation, non-breaking spaces, tabs, hard breaks, and soft hyphens, then see the engine reinterpret that text as a sequence of typed segments with different break behavior. The most important outcome is not that the reader memorizes every helper function. It is that they understand why Pretext does careful preprocessing before any line-breaking arithmetic happens.

The existing explorer page already contains the skeleton of this story. It has a live segment chip demo and a high-level pipeline explanation in [`pages/demos/explorer.html:498-559`](../../../../../../pages/demos/explorer.html) and [`pages/demos/explorer.ts:156-197`](../../../../../../pages/demos/explorer.ts). What it lacks is depth, explicit narrative staging, and a strong visual explanation of the merge passes inside [`src/analysis.ts:783-1007`](../../../../../../src/analysis.ts). This document fills that gap and turns the current codebase into an article-production brief.

## Problem Statement

The browser does not expose "semantic line-breaking units" as a reusable API. It exposes final rendered layout after expensive layout work. Pretext needs something else:

- a normalized text form that matches the targeted CSS-like behavior,
- a reusable segment stream with explicit break kinds,
- script-aware merging rules that match browser behavior better than naive tokenization,
- stable offsets so later stages can relate segments back to original text,
- and a prepared representation that can be measured once and reused many times.

Without this analysis phase, the rest of the engine degrades quickly:

- measurement would happen on overly small or semantically wrong units,
- line breaking would need more ad hoc runtime heuristics,
- browser-specific quirks would leak into `layout()`,
- and the article/demo story would collapse into "some text got split somehow."

The design problem for the article is therefore twofold:

1. Explain the algorithmic role of `analysis.ts` with enough fidelity that a technical reader trusts the implementation.
2. Turn that explanation into an interactive experience that a UX designer and technical writer can stage visually, without requiring them to reverse-engineer the whole repo first.

## Audience And Deliverables

Primary audience for the article:

- frontend engineers who know DOM text measurement pain but do not know Pretext's internals,
- design-engineering readers interested in multilingual layout,
- and technically curious product designers who need an intuition for why "text analysis" precedes "text measurement."

Primary audience for this guide:

- a UX designer planning article scenes, controls, animation states, and visual language,
- a technical writer turning those scenes into prose,
- and an engineer implementing the interactive demos.

Expected deliverables from the article team:

1. One long-form interactive article page or section focused on `analysis.ts`.
2. One or more live demos showing text transformation stages.
3. A narrative arc that starts from raw text and ends at prepared semantic units.
4. Supporting annotations that relate UI states back to code and concepts.

## Scope

In scope:

- whitespace normalization modes in [`src/analysis.ts:56-95`](../../../../../../src/analysis.ts),
- segment break kinds in [`src/analysis.ts:1-54`](../../../../../../src/analysis.ts) and [`src/analysis.ts:321-385`](../../../../../../src/analysis.ts),
- the segmentation and merge pipeline in [`src/analysis.ts:783-944`](../../../../../../src/analysis.ts),
- hard-break chunk compilation in [`src/analysis.ts:946-979`](../../../../../../src/analysis.ts),
- and how `analysis.ts` feeds `prepare()` in [`src/layout.ts:191-260`](../../../../../../src/layout.ts).

Out of scope for this ticket:

- deep line-breaking implementation details in `src/line-break.ts`,
- bidi rendering metadata beyond a brief mention of where it enters the richer path,
- WASM/AssemblyScript port design,
- and exhaustive browser accuracy research. The article can mention those, but it should not become a research-log dump.

## System Context

The current system-level story is already encoded in the repo:

- README explains the public two-phase model in [`README.md:22-44`](../../../../../../README.md).
- Research log explains why the architecture stays split between `prepare()` and `layout()` in [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md).
- Layout entrypoint wires analysis into measurement in [`src/layout.ts:35-59`](../../../../../../src/layout.ts) and [`src/layout.ts:191-206`](../../../../../../src/layout.ts).
- Explorer page frames analysis as one stage in a multi-demo narrative in [`pages/demos/explorer.html:498-559`](../../../../../../pages/demos/explorer.html).

The conceptual pipeline the article should present is:

```text
raw text
  -> normalize whitespace for the chosen mode
  -> word-segment with Intl.Segmenter
  -> split each segment by break-kind characters
  -> merge neighboring pieces to better match browser behavior
  -> compile hard-break chunks
  -> hand the semantic segment stream to measurement.ts
```

The important editorial claim is not "Pretext invented segmentation." It is "Pretext converts general-purpose browser text into a layout-oriented intermediate representation."

## Current-State Architecture

### Core Data Model

`analysis.ts` returns a `TextAnalysis` object. The article should explain it as an aligned set of arrays plus normalized source text, not as an opaque class. Relevant types live in [`src/analysis.ts:1-54`](../../../../../../src/analysis.ts).

Important fields:

- `normalized`: the text after whitespace normalization.
- `texts[]`: segment text values.
- `isWordLike[]`: per-segment semantic hint from `Intl.Segmenter` plus later merging.
- `kinds[]`: one of `text`, `space`, `preserved-space`, `tab`, `glue`, `zero-width-break`, `soft-hyphen`, `hard-break`.
- `starts[]`: character offsets into the normalized string.
- `chunks[]`: precompiled hard-break ranges for later line walking.

This is the core diagram the article should animate:

```text
Input string:
  "Hello, world!\nfoo\u00A0bar"

Normalized:
  "Hello, world!\nfoo\u00A0bar"

Segments:
  [0] "Hello,"      kind=text       start=0
  [1] " "           kind=space      start=6
  [2] "world!"      kind=text       start=7
  [3] "\n"          kind=hard-break start=13
  [4] "foo\u00A0bar" kind=text      start=14

Chunks:
  chunk 0: segments 0..2
  chunk 1: segments 4..4
```

### Why This Representation Exists

The segment stream does three jobs at once:

- It gives measurement larger semantic units than individual characters.
- It exposes explicit break behavior for later line walking.
- It moves language- and browser-specific quirks out of the hot path.

That design goal is reinforced in the repo instructions: `prepare()` should do horizontal analysis work up front, while `layout()` should avoid DOM reads, canvas calls, and string work. See [`AGENTS.md`](../../../../../../AGENTS.md) under the implementation notes and [`TODO.md:23-27`](../../../../../../TODO.md).

## Detailed Algorithm Walkthrough

### Stage 1: Choose A Whitespace Profile

`analyzeText()` takes `text`, `profile`, and `whiteSpace` in [`src/analysis.ts:981-1007`](../../../../../../src/analysis.ts). The first decision is whether the engine is in `normal` or `pre-wrap` mode.

Interpretation for the article:

- `normal` means collapse ordinary spaces and normalize for common app text.
- `pre-wrap` means preserve ordinary spaces, `\t`, and `\n`, while keeping the same general wrapping model.

This is not a full CSS whitespace engine. It is an intentionally narrow surface, aligned with the repo guidance in [`README.md:31-38`](../../../../../../README.md) and [`RESEARCH.md:112-135`](../../../../../../RESEARCH.md).

Suggested interactive scene:

- Two columns labeled `normal` and `pre-wrap`.
- Shared input text containing multiple spaces, tabs, and line breaks.
- Animated diff showing what survives normalization in each mode.

### Stage 2: Word Segmentation With Intl.Segmenter

`buildMergedSegmentation()` gets a shared word segmenter in [`src/analysis.ts:788`](../../../../../../src/analysis.ts) and iterates over `wordSegmenter.segment(normalized)` in [`src/analysis.ts:795-796`](../../../../../../src/analysis.ts).

Important editorial point:

- `Intl.Segmenter` is the starting point, not the final answer.
- It provides word-like hints and boundaries.
- Pretext then refines those outputs for layout-specific behavior.

This distinction matters because it prevents the article from over-claiming. The article should say: "Pretext stands on browser segmentation primitives, then adds targeted semantic passes."

### Stage 3: Split By Break-Kind Characters

Each `Intl.Segmenter` unit is further split by `splitSegmentByBreakKind()` in [`src/analysis.ts:336-385`](../../../../../../src/analysis.ts). The classifier lives in [`src/analysis.ts:321-334`](../../../../../../src/analysis.ts).

Break kinds and how to explain them:

- `text`: paintable content with normal wrap behavior.
- `space`: collapsible ordinary space in normal mode.
- `preserved-space`: visible ordinary space in pre-wrap mode.
- `tab`: a preserved tab stop token in pre-wrap mode.
- `glue`: no-break separators such as `NBSP`, `NNBSP`, and similar glue characters.
- `zero-width-break`: a break opportunity with no visible width.
- `soft-hyphen`: an invisible discretionary breakpoint.
- `hard-break`: an explicit forced line break.

Recommended article visualization:

- Show each character as a pill while typing.
- When classification runs, pills change color and group into segments.
- Hovering a segment should reveal:
  - raw substring,
  - break kind,
  - `isWordLike`,
  - start offset.

### Stage 4: Merge Passes That Recover Browser-Like Semantics

This is the heart of the article. The writer should not gloss over it. `buildMergedSegmentation()` contains a sequence of local, evidence-driven heuristics that fix cases where naive segmentation would produce bad measurement or bad breaks.

The main families are:

1. Merge punctuation into neighboring text:
   - left-sticky punctuation,
   - repeated punctuation runs,
   - hyphen attachment when appropriate.

2. Merge script-specific context:
   - CJK closing-quote carry,
   - CJK line-start-prohibited followers,
   - Myanmar medial glue,
   - Arabic no-space punctuation clusters,
   - Arabic punctuation-plus-mark behavior.

3. Merge product-shaped runs:
   - URL-like runs,
   - URL query suffixes,
   - numeric expressions,
   - ASCII punctuation chains,
   - escaped quote clusters.

4. Preserve non-breaking glue as visible content while preventing ordinary boundaries:
   - see `mergeGlueConnectedTextRuns()` in [`src/analysis.ts:682-753`](../../../../../../src/analysis.ts).

5. Repair edge cases around space-plus-marks before Arabic text:
   - see [`src/analysis.ts:925-940`](../../../../../../src/analysis.ts).

This section should include a "before / after" gallery rather than prose alone. Example cases:

- `"Hello," + "world"` becomes `"Hello,"` then `" "` then `"world"`.
- `"https://example.com/path?q=1"` becomes structured URL units rather than arbitrary punctuation splits.
- `"7:00-9:00"` stays semantically numeric instead of fragmenting.
- `"foo\u00A0bar"` behaves like one unbreakable run.
- Arabic punctuation with no space remains attached to the following Arabic text.
- CJK punctuation that must not start a line sticks to adjacent CJK text.

Suggested diagram:

```text
Intl.Segmenter output
  ["https", ":", "//", "example", ".", "com", "/", "path?q", "=", "1"]

After break-kind split
  same units, each tagged as text/space/etc.

After mergeUrlLikeRuns
  ["https://example.com/path?q"]

After mergeUrlQueryRuns
  ["https://example.com/path?", "q=1"]

After numeric / punctuation / glue passes
  final layout-oriented stream
```

The exact example can vary, but the scene should visibly communicate that multiple lightweight local passes are simpler and safer than one giant magical tokenizer.

### Stage 5: Compact And Compile Chunks

After merge passes, empty entries are compacted and `compileAnalysisChunks()` builds line-walking chunks in [`src/analysis.ts:946-979`](../../../../../../src/analysis.ts). In `pre-wrap` mode, hard breaks split the segment stream into chunks. In `normal` mode, the whole paragraph is one chunk.

This is a good place to explain why the segment stream is not only semantic but operational. It already contains information that later stages use directly.

Suggested scene:

- Timeline of segments with hard-break markers.
- Hard-break markers become chunk boxes.
- Then show how those chunk boxes feed the next phase without re-parsing text.

## Pseudocode

The article should include one simplified pseudocode block. It should intentionally omit edge-case helpers while preserving the overall control flow.

```ts
function analyzeText(text, profile, whiteSpaceMode) {
  const whiteSpaceProfile = getWhiteSpaceProfile(whiteSpaceMode)
  const normalized = normalize(text, whiteSpaceProfile)
  if (normalized.length === 0) return emptyAnalysis()

  let pieces = []
  for (const word of wordSegmenter.segment(normalized)) {
    pieces.push(...splitSegmentByBreakKind(
      word.segment,
      word.isWordLike,
      word.index,
      whiteSpaceProfile,
    ))
  }

  let merged = mergeLocalScriptAndPunctuationRules(pieces, profile)
  merged = mergeGlueConnectedRuns(merged)
  merged = mergeUrlLikeRuns(merged)
  merged = mergeUrlQueryRuns(merged)
  merged = mergeNumericRuns(merged)
  merged = splitHyphenatedNumericRuns(merged)
  merged = mergeAsciiPunctuationChains(merged)
  merged = carryTrailingForwardStickyAcrossCJKBoundary(merged)
  merged = fixArabicSpacePlusMarks(merged)

  return {
    normalized,
    texts: merged.texts,
    kinds: merged.kinds,
    isWordLike: merged.isWordLike,
    starts: merged.starts,
    chunks: compileAnalysisChunks(merged, whiteSpaceProfile),
  }
}
```

## Article Narrative Structure

Recommended structure for the final article:

1. Start with the user-visible problem.
   - Raw browser text is expensive to inspect after layout.
   - Pretext instead builds a reusable semantic representation first.

2. Introduce the concept of "engine concepts."
   - Not all spaces are the same.
   - Not all punctuation is breakable.
   - Some invisible characters are semantically important.

3. Show the first transformation.
   - Raw string -> normalized string -> rough segmenter output.

4. Show the merge passes.
   - Use concrete multilingual examples.
   - Explain that the engine gets closer to browser behavior through targeted local rules.

5. Show the resulting prepared analysis object.
   - Emphasize parallel arrays and chunk boundaries.

6. Bridge to measurement.
   - These segments are the units that `measurement.ts` measures once.

The narrative should feel like a microscope zoom:

```text
user text
  -> character classes
  -> segments
  -> semantic merges
  -> prepared analysis object
  -> handoff to measurement
```

## UX Design Guidance

### Visual Grammar

Use a visual system where each break kind keeps a stable color across the whole article and demo suite. The current explorer demo already does this in a primitive way through CSS class names and segment chips in [`pages/demos/explorer.ts:185-196`](../../../../../../pages/demos/explorer.ts). Expand that idea rather than reinventing it.

Recommended visual encodings:

- `text`: warm neutral.
- `space`: pale green.
- `preserved-space`: brighter green with visible fill.
- `tab`: blue.
- `glue`: indigo or dark blue.
- `zero-width-break`: dashed outline or hairline marker.
- `soft-hyphen`: magenta accent.
- `hard-break`: red or coral divider.

Recommended interaction patterns:

- live text input with curated example presets,
- stepper or timeline that reveals one analysis pass at a time,
- hover tooltips for offsets and metadata,
- toggle for `normal` vs `pre-wrap`,
- compare mode for "before merge" and "after merge."

Avoid:

- hiding all complexity behind passive prose,
- giant tables without visual transformation,
- or a single static screenshot of segment arrays.

### Suggested Demo Modules

Module A: Raw input to normalized text

- Input area with invisible character reveal toggle.
- Inline annotations for collapsed spaces, tabs, `NBSP`, `ZWSP`, `SHY`, and `\n`.

Module B: Segment stream explorer

- Chip row or lane view with one row per pass.
- Each row reuses the same x-axis string positions.

Module C: Merge-pass gallery

- Preset-driven carousel:
  - URL/query,
  - Arabic punctuation,
  - CJK punctuation,
  - numeric/time range,
  - NBSP glue,
  - pre-wrap spaces/tabs/hard breaks.

Module D: Analysis object inspector

- Side panel that renders:
  - `texts[]`,
  - `kinds[]`,
  - `starts[]`,
  - `chunks[]`.

## Technical Implementation Guide For The Demo Team

### Reuse Existing Entry Points

Start from the current explorer demo rather than building from scratch:

- [`pages/demos/explorer.html:532-559`](../../../../../../pages/demos/explorer.html)
- [`pages/demos/explorer.ts:156-197`](../../../../../../pages/demos/explorer.ts)

The current code calls `prepareWithSegments(text, FONT)` and then renders `prepared.segments`, `prepared.kinds`, and `prepared.widths`. For the article, that is necessary but not sufficient. The article-specific implementation should expose intermediate states that `prepareWithSegments()` hides.

### Proposed Demo Data Flow

The new demo page should not mutate library internals. Instead, it should add a local "explain analysis" helper in the page code that mirrors the stages at a presentation level.

Recommended presentation-layer API:

```ts
type AnalysisExplainStage = {
  id: string
  label: string
  segments: Array<{
    text: string
    kind: string
    isWordLike: boolean
    start: number
    note?: string
  }>
}

function explainAnalysisStages(text: string, whiteSpace: 'normal' | 'pre-wrap'): AnalysisExplainStage[]
```

Implementation note:

- It is acceptable for the article demo to import private helpers from `src/analysis.ts` only if the project owner is comfortable with demo-to-internal coupling.
- The safer option is to duplicate a small amount of explanatory logic in `pages/demos/` purely for visualization.
- The article code should not become the de facto public API.

### Demo State Model

Recommended state:

```ts
type ArticleAnalysisState = {
  input: string
  whiteSpace: 'normal' | 'pre-wrap'
  preset: string
  revealInvisible: boolean
  selectedStageId: string
  selectedSegmentIndex: number | null
}
```

Derived state:

- `stages = explainAnalysisStages(input, whiteSpace)`
- `prepared = prepareWithSegments(input, font, { whiteSpace })`
- `selectedSegmentMeta`
- `chunkSummary`

### Performance Constraints

These article demos do not need to be benchmark-grade, but they should respect the library's architecture:

- keep the article's extra introspection outside the hot `layout()` path,
- do not introduce DOM-measurement-based explanations,
- and avoid building explanations that imply the library re-parses text every frame in production.

## Copy Guidance For The Writer

Preferred phrasing:

- "semantic segment stream"
- "break kind"
- "prepared analysis object"
- "targeted local merge passes"
- "browser-like behavior"
- "moves complexity out of the resize hot path"

Avoid misleading phrasing:

- "full browser layout emulation"
- "perfect Unicode engine"
- "AI tokenizer"
- "regex-only segmentation"

Important nuance to preserve:

- `Intl.Segmenter` is foundational but insufficient alone.
- The merge passes are not arbitrary hacks; they are small evidence-driven keeps accumulated from browser accuracy work.
- Pretext targets a common app-text CSS surface, not all possible browser text behavior.

## Risks And Editorial Pitfalls

1. Over-teaching every helper function.
   - The audience needs the families of rules and the reasons for them, not a function-by-function recitation.

2. Presenting heuristics as universal truths.
   - Many of these rules are targeted to the repo's supported CSS and browser scope.

3. Hiding multilingual examples.
   - If the article only uses English text, it undersells why `analysis.ts` exists.

4. Overstating determinism.
   - Some behavior is browser-profile-sensitive and intentionally tuned.

5. Forgetting the bridge to measurement.
   - The analysis story must end by setting up the next article about `measurement.ts`.

## Proposed Implementation Plan

1. Expand the current explorer demo into a staged analysis explainer.
2. Add curated presets that each justify one merge family.
3. Add an analysis-object inspector with offsets and chunk visualization.
4. Write narrative copy that alternates between prose and live explanation.
5. Cross-link the end of the article to the measurement article.

## Testing And Review Strategy

For article implementation review:

1. Validate all examples against the current behavior of `prepareWithSegments()`.
2. Ensure the interactive visuals match the actual current segment kinds.
3. Check that invisible characters render unambiguously when reveal mode is on.
4. Review multilingual presets with someone who can sanity-check the examples.
5. Verify the prose does not imply support beyond the documented CSS target in [`README.md:130-140`](../../../../../../README.md).

## File Reference Map

Primary source files:

- [`src/analysis.ts:1-1007`](../../../../../../src/analysis.ts)
- [`src/layout.ts:35-59`](../../../../../../src/layout.ts)
- [`src/layout.ts:191-260`](../../../../../../src/layout.ts)
- [`pages/demos/explorer.ts:156-197`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html:498-559`](../../../../../../pages/demos/explorer.html)

Secondary context files:

- [`README.md:22-44`](../../../../../../README.md)
- [`README.md:130-140`](../../../../../../README.md)
- [`RESEARCH.md:20-54`](../../../../../../RESEARCH.md)
- [`RESEARCH.md:82-145`](../../../../../../RESEARCH.md)
- [`TODO.md:23-27`](../../../../../../TODO.md)

## Open Questions

1. Should the article expose actual intermediate internal passes directly from library code, or should it use a presentation-only explainer model?
2. How much browser-profile nuance should appear in the analysis article versus the measurement article?
3. Should the article include an "advanced mode" that reveals `starts[]` and `chunks[]`, or should that stay in a separate inspector panel?
4. Is it worth adding a side-by-side "naive segmentation vs final segmentation" comparison to make the merge passes more legible?

## References

- [`src/analysis.ts`](../../../../../../src/analysis.ts)
- [`src/layout.ts`](../../../../../../src/layout.ts)
- [`pages/demos/explorer.ts`](../../../../../../pages/demos/explorer.ts)
- [`pages/demos/explorer.html`](../../../../../../pages/demos/explorer.html)
- [`README.md`](../../../../../../README.md)
- [`RESEARCH.md`](../../../../../../RESEARCH.md)
