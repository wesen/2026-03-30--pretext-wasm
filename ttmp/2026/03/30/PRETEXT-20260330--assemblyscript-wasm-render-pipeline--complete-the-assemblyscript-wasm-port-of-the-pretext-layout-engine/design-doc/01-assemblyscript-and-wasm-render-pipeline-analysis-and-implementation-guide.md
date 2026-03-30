---
Title: AssemblyScript and WASM render pipeline analysis and implementation guide
Ticket: PRETEXT-20260330--assemblyscript-wasm-render-pipeline
Status: active
Topics:
    - pretext
    - wasm
    - assemblyscript
    - text-layout
DocType: design-doc
Intent: long-term
Owners: []
RelatedFiles:
    - Path: README.md
      Note: Public API, intended scope, and stated future server-side ambition
    - Path: RESEARCH.md
      Note: Historical rationale for keeping layout arithmetic-only and measurement browser-grounded
    - Path: STATUS.md
      Note: Current accuracy and performance baseline for the JavaScript engine
    - Path: TODO.md
      Note: Current open questions including explicit server canvas support
    - Path: assembly/pretext-layout.ts
      Note: |-
        Current AssemblyScript implementation
        Current AssemblyScript implementation and exported capabilities
    - Path: package.json
      Note: Export surface and wasm build command
    - Path: pages/demos/explorer-wasm.html
      Note: |-
        Human-facing description of the current narrow WASM scope
        Human-facing statement of the current narrow WASM scope
    - Path: pages/demos/explorer-wasm.ts
      Note: Current parity and benchmark demo for the WASM path
    - Path: scripts/build-wasm.mjs
      Note: How the AssemblyScript module is compiled today
    - Path: src/analysis.ts
      Note: |-
        Text normalization, segmentation, and preprocessing rules that are not yet ported
        Unported semantic analysis pipeline and preprocessing rules
    - Path: src/bidi.ts
      Note: Rich-path bidi metadata scope and non-scope for the hot layout path
    - Path: src/generated/pretext-layout.d.ts
      Note: Actual exported WASM ABI surface today
    - Path: src/layout.test.ts
      Note: Existing automated coverage and evidence that WASM lacks dedicated tests
    - Path: src/layout.ts
      Note: |-
        Public prepare/layout APIs and measurement-to-layout bridge
        Public prepare/layout bridge and prepared-state compilation
    - Path: src/line-break.ts
      Note: |-
        Canonical JavaScript line-walking algorithm that the WASM port mirrors in part
        Reference arithmetic line walker mirrored by the AssemblyScript port
    - Path: src/measurement.ts
      Note: |-
        Browser canvas measurement backend and engine-profile shims
        Browser-grounded measurement backend and portability gap
    - Path: src/wasm-layout.ts
      Note: |-
        Current JavaScript wrapper around the AssemblyScript module
        Current JS upload wrapper and runtime adapter
ExternalSources: []
Summary: Detailed analysis of the current AssemblyScript/WASM port, the surrounding JavaScript pipeline, and a phased implementation plan for a host-measured portable render pipeline that can run in browser and WASI contexts.
LastUpdated: 2026-03-30T08:05:38.955597361-04:00
WhatFor: Explain exactly what has already been ported to AssemblyScript, what has not, and how to finish the work without regressing the architecture that makes Pretext fast and accurate.
WhenToUse: Use when planning further WASM work, onboarding a new engineer to the Pretext pipeline, or designing a browser-plus-WASI text layout architecture.
---


# AssemblyScript and WASM render pipeline analysis and implementation guide

## Executive Summary

Pretext already has a strong separation between "expensive one-time work" and "cheap repeated layout work." The JavaScript engine performs text normalization, `Intl.Segmenter`-driven segmentation, script-specific preprocessing, browser-grounded measurement, prepared-state compilation, and then arithmetic-only line walking. That overall split is explicit in the repo and is one of the main reasons the checked-in browser sweep is clean while `layout()` remains extremely fast (`README.md:27-31`, `STATUS.md:15-17`, `STATUS.md:39-42`, `src/layout.ts:1-33`, `src/layout.ts:191-391`, `src/layout.ts:495-500`).

The current AssemblyScript port is real but intentionally narrow. It does not implement the full Pretext pipeline. It accepts already-prepared numeric arrays from JavaScript, stores them as a WASM-side `PreparedState`, and runs the arithmetic line-counting core there. It exports only five runtime operations: clear state, upload a prepared state, count lines, compute height, and batch-count lines (`assembly/pretext-layout.ts:413-473`, `src/generated/pretext-layout.d.ts:5-58`, `src/wasm-layout.ts:32-40`). The demo says this plainly: `prepare()` stays in JavaScript, then the numeric state is uploaded to WASM (`pages/demos/explorer-wasm.html:303-309`, `pages/demos/explorer-wasm.ts:282-337`).

That means "complete the AssemblyScript port" can mean two different things, and the ticket should not blur them:

1. Complete the arithmetic and prepared-state part of the engine in WASM.
2. Complete the full raw-text-to-layout pipeline in a way that can run in non-browser environments.

The first is close. The second is much larger, because the missing work is not only "text measurement." The current JavaScript pipeline also depends on `Intl.Segmenter` at both word and grapheme granularity, browser canvas measurement, DOM-based emoji calibration in some environments, and string-based line materialization for the rich APIs (`src/analysis.ts:76-95`, `src/analysis.ts:783-1007`, `src/layout.ts:67-77`, `src/layout.ts:191-391`, `src/measurement.ts:27-40`, `src/measurement.ts:123-151`, `src/layout.ts:542-705`).

The practical recommendation in this guide is:

1. Do not jump directly to a "pure AssemblyScript everything" plan.
2. First formalize a portable host/WASM boundary.
3. Keep measurement and possibly segmentation as host capabilities.
4. Extend WASM from "line count only" to "prepared-state compiler plus range-based layout outputs."
5. Only consider a full in-WASM text-analysis implementation after the host-boundary design is stable and the actual product need justifies replacing `Intl.Segmenter`.

That staged plan gets Pretext to a credible browser-plus-WASI story much faster than an all-at-once port, and it keeps the current architecture honest.

## Problem Statement

The user-visible goal is straightforward: feed text into Pretext, let some runtime measure text width, then compute layout in a portable way that is not tied to synchronous browser DOM measurement. In browser terms, this is already the point of the library. In portable-runtime terms, the same idea should eventually work in worker-like, server-like, or WASI-hosted environments where the host can provide text measurement.

The repository already makes the core architectural claim:

- do the expensive work once in `prepare()`,
- keep `layout()` arithmetic-only,
- avoid reintroducing DOM reads into the hot path (`RESEARCH.md:20-38`, `RESEARCH.md:39-54`, `TODO.md:23-24`).

The current gap is that `prepare()` itself is not portable. It relies on browser-adjacent facilities:

- `Intl.Segmenter` for word segmentation in `src/analysis.ts` (`src/analysis.ts:76-95`, `src/analysis.ts:783-797`);
- `Intl.Segmenter` again for grapheme segmentation in `src/layout.ts` and `src/measurement.ts` (`src/layout.ts:67-77`, `src/measurement.ts:108-112`);
- `OffscreenCanvas` or DOM canvas for width measurement (`src/measurement.ts:27-40`);
- a DOM span for emoji calibration when the browser over-measures emoji in canvas (`src/measurement.ts:123-151`).

The current WASM module therefore cannot be described as "the Pretext engine in WASM." It is better described as "the numeric resize hot path in WASM, fed by a JavaScript-prepared state."

## Scope And Definitions

Before planning implementation, define the target precisely.

### What "ported already" means in this repo

Today the AssemblyScript module contains:

- a WASM-side prepared-state container,
- simple-path line counting,
- general-path line counting with tabs, hard breaks, and soft hyphen handling,
- height calculation from line count,
- batch counting across handles and widths (`assembly/pretext-layout.ts:1-473`).

It does not contain:

- text normalization,
- word segmentation,
- grapheme segmentation,
- punctuation/glue preprocessing,
- bidi metadata computation,
- browser measurement,
- rich line materialization,
- range-walking outputs (`src/analysis.ts`, `src/measurement.ts`, `src/layout.ts:542-705`, `src/generated/pretext-layout.d.ts:5-58`).

### What "full WASM render pipeline" could mean

There are three distinct targets:

1. **Hybrid browser pipeline**
   Raw text enters JavaScript, JavaScript does analysis and measurement, WASM does repeated arithmetic layout.

2. **Host-measured portable pipeline**
   Raw text enters a portable API. The host provides capabilities such as segmentation and/or measurement. WASM owns the engine core and possibly prepared-state compilation. This can work in browser, worker, or WASI hosts.

3. **Mostly self-contained WASM pipeline**
   Raw text enters WASM, WASM performs analysis internally, and only measurement is delegated to the host. This is much more ambitious because it requires replacing the current `Intl.Segmenter`-centered analysis layer.

This ticket should optimize for target 2 first. It is the best balance between realism and portability.

## Current-State Architecture

## Public API And Runtime Intent

The public README describes two user-facing modes:

1. height prediction with `prepare()` + `layout()`,
2. manual line layout with `prepareWithSegments()` + rich line APIs (`README.md:20-31`, `README.md:52-122`).

The README also states the design center:

- `prepare()` performs normalization, segmentation, glue rules, and measurement;
- `layout()` is "pure arithmetics" afterward (`README.md:27-31`, `README.md:97-106`).

That same split appears in `src/layout.ts`:

- `prepareInternal()` calls `analyzeText(...)` then `measureAnalysis(...)` (`src/layout.ts:424-431`);
- `layout()` delegates to `countPreparedLines(...)` and multiplies by `lineHeight` (`src/layout.ts:495-500`);
- `layoutWithLines()`, `walkLineRanges()`, and `layoutNextLine()` reuse the same prepared state but add richer bookkeeping (`src/layout.ts:667-705`).

The current benchmark snapshot reinforces the design intent: `prepare()` is still the expensive phase, while `layout()` is effectively free compared to DOM measurement (`STATUS.md:39-42`, `STATUS.md:79-80`).

## Stage 1: Analysis (`src/analysis.ts`)

`src/analysis.ts` is the part of the system that an intern is most likely to underestimate. It is not just "call `Intl.Segmenter`." It is a semantic normalization and rewriting pipeline.

### Core data model

The analysis layer distinguishes eight break kinds:

- `text`
- `space`
- `preserved-space`
- `tab`
- `glue`
- `zero-width-break`
- `soft-hyphen`
- `hard-break` (`src/analysis.ts:1-11`)

The output of analysis is `TextAnalysis`, which contains:

- normalized source text,
- merged segment arrays (`texts`, `isWordLike`, `kinds`, `starts`),
- chunk metadata used later for hard-break-aware line walking (`src/analysis.ts:20-34`).

### Main algorithm

The high-level flow of `analyzeText()` is:

```text
input text
  -> normalize whitespace according to whiteSpace mode
  -> segment words with Intl.Segmenter(word)
  -> split each segment by break-kind characters
  -> merge and rewrite context-sensitive runs
  -> compile chunk boundaries for hard breaks
  -> return TextAnalysis
```

The entrypoint is short (`src/analysis.ts:981-1007`), but most of the complexity lives in `buildMergedSegmentation(...)` (`src/analysis.ts:783-944`).

### Important preprocessing rules already encoded

The code already contains many browser-parity decisions that are not present in the current AssemblyScript module:

- whitespace normalization for `normal` and `{ whiteSpace: 'pre-wrap' }` (`src/analysis.ts:40-74`);
- classification of visible spaces, tabs, hard breaks, glue, zero-width breaks, and soft hyphens (`src/analysis.ts:321-384`);
- URL-like run merging and query-run splitting (`src/analysis.ts:396-508`);
- numeric/time-range merging and numeric-ID splitting (`src/analysis.ts:510-680`);
- glue-connected text merging (`src/analysis.ts:682-753`);
- CJK punctuation/quote carry rules (`src/analysis.ts:233-246`, `src/analysis.ts:755-780`, `src/analysis.ts:799-859`);
- Arabic no-space punctuation and mark attachment rules (`src/analysis.ts:293-310`, `src/analysis.ts:827-940`);
- hard-break chunk compilation for `pre-wrap` (`src/analysis.ts:946-979`).

This matters because any "full raw-text WASM pipeline" must either:

- port these rules faithfully,
- or keep analysis outside WASM and feed WASM an analysis IR.

That is why "just add a measurement callback" is not enough.

## Stage 2: Measurement (`src/measurement.ts`)

Measurement is the second major boundary.

### Current behavior

`getMeasureContext()` requires either:

- `OffscreenCanvas`, or
- `document.createElement('canvas')` (`src/measurement.ts:27-40`).

If neither exists, it throws:

```text
Text measurement requires OffscreenCanvas or a DOM canvas context.
```

That is the clearest evidence that current `prepare()` is not host-neutral.

### Measurement responsibilities

The measurement layer is not a single `measureText(text)` call. It also owns:

- per-font segment metric caches (`src/measurement.ts:18-20`, `src/measurement.ts:43-63`);
- engine-profile shims such as Safari tolerance and soft-hyphen policy flags (`src/measurement.ts:11-16`, `src/measurement.ts:65-101`);
- emoji correction based on browser canvas-vs-DOM discrepancy (`src/measurement.ts:123-151`);
- grapheme-width and grapheme-prefix-width derivation for breakable runs (`src/measurement.ts:174-212`);
- font-bound measurement state assembly (`src/measurement.ts:214-225`).

The design implication is important: a portable measurement boundary should not be designed as one scalar callback. It should account for:

- repeated segment measurements,
- grapheme-level sub-measurements,
- prefix-width measurements where needed,
- per-font cache lifetime.

## Stage 3: Prepared-State Compilation (`src/layout.ts`)

`measureAnalysis(...)` in `src/layout.ts` is the real bridge from semantic analysis to numeric layout state (`src/layout.ts:191-391`).

It is responsible for:

- measuring each analyzed segment,
- converting soft hyphens, tabs, and hard breaks into special numeric behavior,
- splitting CJK text into smaller prepared units,
- computing `lineEndFitAdvances` and `lineEndPaintAdvances`,
- filling `breakableWidths` and optional `breakablePrefixWidths`,
- mapping analysis chunks to prepared chunks,
- optionally computing `segLevels` for the rich path.

This step matters for WASM planning because the current AssemblyScript module does not own it. The wrapper in `src/wasm-layout.ts` uploads the output of this step after JavaScript has already done all the work (`src/wasm-layout.ts:71-173`).

## Stage 4: Arithmetic Layout (`src/line-break.ts`)

This is the stage already partially ported to AssemblyScript.

### JavaScript structure

The line-break layer has:

- `countPreparedLines()` as the fast-path counter entrypoint (`src/line-break.ts:133-138`);
- `walkPreparedLines()` as the general walker that can emit line ranges (`src/line-break.ts:368-655`);
- `layoutNextLineRange()` as the single-step streaming API (`src/line-break.ts:657-1056`);
- a simple-path variant for the common segment model (`src/line-break.ts:140-366`, `src/line-break.ts:915-1056`).

### Important algorithm details

The arithmetic walker is not trivial "sum widths until overflow." It carries:

- a pending break candidate,
- fit width versus paint width,
- tab-stop advancement from current line width,
- soft-hyphen continuation logic,
- chunk boundaries for hard breaks,
- grapheme-level overflow handling for breakable segments.

These are the details that make the current AssemblyScript port useful: it already mirrors the hardest part of the hot path.

### Fit width versus paint width

One subtle but important distinction:

- `lineEndFitAdvances` decide whether a break fits,
- `lineEndPaintAdvances` decide how wide a rendered line actually paints (`src/layout.ts:84-95`, `src/layout.ts:321-329`, `src/line-break.ts:458-466`, `src/line-break.ts:598-650`).

The current WASM port only uploads `lineEndFitAdvances`, not `lineEndPaintAdvances` (`src/wasm-layout.ts:75-80`, `src/wasm-layout.ts:139-153`, `assembly/pretext-layout.ts:1-16`). That is acceptable for line count and height, but it is one of the reasons the current port cannot yet expose rich line geometry.

## Stage 5: Rich Path And Bidi

The rich API is a separate concern from the hot path.

`src/bidi.ts` computes simplified embedding levels for `prepareWithSegments()` only and the file comment explicitly says the line-breaking engine does not consume those levels (`src/bidi.ts:1-5`, `src/bidi.ts:164-172`).

`layoutWithLines()` and `layoutNextLine()` also require:

- segment text arrays,
- grapheme caches,
- line-text materialization logic (`src/layout.ts:503-705`).

This means a "full render pipeline" has at least two milestones:

1. height-only / line-count-only portability,
2. rich line-range and text-materialization portability.

The current WASM port only addresses the first.

## What Has Already Been Ported To AssemblyScript

The easiest way to understand the current port is to compare the data it accepts and the operations it exports.

## Current WASM ABI

The generated type declarations show the AssemblyScript module exports exactly these operations:

- `clearPreparedStates()`
- `createPreparedState(...)`
- `countPreparedLines(handle, maxWidth)`
- `layoutHeight(handle, maxWidth, lineHeight)`
- `countPreparedLinesBatch(handles, widths, repeats)`
- `getPreparedStateCount()` (`src/generated/pretext-layout.d.ts:5-58`)

That is a narrow ABI centered on prepared numeric state and line counting.

## Current uploaded state shape

The `InternalPreparedText` type used by the wrapper contains:

- `widths`
- `lineEndFitAdvances`
- `kinds`
- `simpleLineWalkFastPath`
- `breakableWidths`
- `breakablePrefixWidths`
- `discretionaryHyphenWidth`
- `tabStopAdvance`
- `chunks` (`src/wasm-layout.ts:7-21`)

It does **not** include:

- `lineEndPaintAdvances`
- `segments`
- `segLevels` (`src/layout.ts:83-109`, `src/wasm-layout.ts:7-21`)

This is an intentional narrowing of the prepared state to the minimum needed for count/height.

## Ported algorithms

The AssemblyScript module already mirrors:

- break-kind encoding (`assembly/pretext-layout.ts:19-26`, `src/wasm-layout.ts:42-51`);
- simple-path line counting (`assembly/pretext-layout.ts:222-287`);
- general-path line counting with chunk support (`assembly/pretext-layout.ts:289-407`);
- tab-stop behavior (`assembly/pretext-layout.ts:55-61`);
- grapheme-level overflow for breakable runs (`assembly/pretext-layout.ts:144-173`);
- soft-hyphen continuation logic (`assembly/pretext-layout.ts:175-220`, `assembly/pretext-layout.ts:326-387`);
- prepared-state handle storage and batch counting (`assembly/pretext-layout.ts:28-39`, `assembly/pretext-layout.ts:409-473`).

## How the wrapper works today

`src/wasm-layout.ts` does three jobs:

1. load the compiled `.wasm` asset (`src/wasm-layout.ts:206-219`);
2. flatten JavaScript prepared arrays into typed arrays suitable for the module (`src/wasm-layout.ts:71-137`);
3. expose a higher-level API for `upload`, `countLines`, `layoutHeight`, and batch counting (`src/wasm-layout.ts:175-203`).

The wrapper also copies browser-profile flags into the WASM prepared state:

- `lineFitEpsilon`
- `preferPrefixWidthsForBreakableRuns`
- `preferEarlySoftHyphenBreak` (`src/measurement.ts:11-16`, `src/measurement.ts:65-101`, `src/wasm-layout.ts:139-153`)

That is important because it means the AssemblyScript algorithm is already parameterized by host/browser profile rather than hard-coding every policy.

## Evidence From The Demo

The demo is the clearest human-readable statement of the current scope:

- "This page keeps `prepare()` in JavaScript..."
- "The current wasm port targets the arithmetic layout core after preparation."
- "It does not replace `Intl.Segmenter`, canvas measurement, or the rich line-materialization APIs." (`pages/demos/explorer-wasm.html:303-309`)

The benchmark code says the same thing operationally:

- build prepared JS handles,
- upload them to WASM,
- compare JS layout, WASM layout, and DOM (`pages/demos/explorer-wasm.ts:282-337`).

## What Has Not Been Ported Yet

This section should be read as the real gap analysis.

## Missing 1: Raw-text analysis in WASM

None of `src/analysis.ts` has been ported. That means the current WASM path cannot accept raw text and produce a prepared state by itself.

This is a much larger gap than it first looks because the file contains:

- `Intl.Segmenter` dependency,
- Unicode/script heuristics,
- whitespace-mode semantics,
- URL/numeric/Arabic/CJK merge rules,
- hard-break chunk compilation (`src/analysis.ts:76-95`, `src/analysis.ts:321-384`, `src/analysis.ts:396-508`, `src/analysis.ts:535-944`, `src/analysis.ts:946-1007`).

## Missing 2: Measurement abstraction

The current measurement layer assumes a browser-like canvas surface. It throws when no canvas context exists (`src/measurement.ts:27-40`).

So even if analysis were available in WASM, the current system still would not have a portable measurement contract for:

- browser DOM/canvas,
- worker/offscreen canvas,
- server/WASI hosts.

## Missing 3: WASM-side prepared-state compilation

The current AssemblyScript module does not compile prepared state from analysis output. It only stores arrays JavaScript already prepared (`assembly/pretext-layout.ts:413-443`, `src/wasm-layout.ts:71-173`).

That means the measurement-to-prepared bridge, including CJK prepared splitting and line-end fit/paint calculations, still lives entirely in JavaScript (`src/layout.ts:191-391`).

## Missing 4: Rich line outputs

The current WASM surface does not export:

- line ranges,
- line widths,
- streaming next-line stepping,
- materialized line text (`src/generated/pretext-layout.d.ts:5-58`).

Because of that, it cannot yet back:

- `walkLineRanges()`,
- `layoutNextLine()`,
- `layoutWithLines()` (`src/layout.ts:667-705`).

## Missing 5: `lineEndPaintAdvances`

The current WASM prepared state omits paint-advance data and therefore cannot exactly reproduce the geometry that the JS rich walker uses for painted widths around hanging spaces, soft hyphens, or tabs (`src/layout.ts:84-95`, `src/line-break.ts:458-466`, `src/line-break.ts:600-650`, `src/wasm-layout.ts:7-21`).

This is a concrete implementation gap, not just a conceptual one.

## Missing 6: Automated validation of the WASM path

The automated test suite is rich for the JavaScript engine but contains no dedicated `wasm` tests (`src/layout.test.ts:1-618`; search result: no wasm entries in that file). Current validation of the WASM path is mainly:

- `bun run wasm:build`
- the demo page build
- interactive/manual parity in `pages/demos/explorer-wasm.*`

That is not enough for a production-quality portable engine.

## Current Validation Snapshot

During this ticket, the following commands succeeded:

```sh
bun run wasm:build
bun test
bun build pages/demos/explorer-wasm.html --outdir /tmp/pretext-ticket-wasm-build
```

Observed outputs:

- `bun test` passed `60` tests in `src/layout.test.ts`.
- the demo bundle emitted:
  - `explorer-wasm-3czft37m.js`
  - `explorer-wasm.html`
  - `pretext-layout-d566gd7j.wasm`

The typecheck/lint command also completed without errors:

```sh
bun run check
```

but it still reports three warnings:

- generated-expression warning in `src/generated/pretext-layout.js`,
- `Function(...)` dynamic import warning in `src/wasm-layout.ts`,
- unbound-method warning in `src/wasm-layout.ts`.

Those warnings do not invalidate the current demo path, but they are part of the present state and should be tracked.

## Algorithm Walkthrough For A New Intern

This section explains the whole system as if you are about to modify it.

## Mental model

Think of Pretext as a small compiler:

```text
raw text
  -> analysis IR
  -> measured/prepared numeric state
  -> layout facts at a width
  -> optional line text / line ranges
```

The fact that it looks like a compiler is not an analogy flourish. It helps make good engineering decisions:

- analysis is syntax/semantic preprocessing,
- measurement is lowering into host-specific numeric facts,
- layout is a deterministic execution phase over a prepared IR.

The AssemblyScript/WASM work should preserve that model.

## Detailed per-stage explanation

### Stage A: normalize and segment

The analysis layer first picks the whitespace mode and normalizes the source:

- in `normal`, collapse runs and trim edges;
- in `pre-wrap`, preserve ordinary spaces and hard breaks but normalize CRLF-like cases (`src/analysis.ts:49-74`).

It then segments using `Intl.Segmenter` at word granularity and immediately splits segments by break-kind characters so later phases can distinguish:

- visible preserved spaces,
- tabs,
- hard breaks,
- glue,
- soft hyphens,
- zero-width breaks (`src/analysis.ts:336-384`, `src/analysis.ts:783-797`).

### Stage B: merge context-sensitive runs

After the raw segment stream exists, the analysis layer applies many semantic repairs:

- attach punctuation to the preceding word,
- carry opening quote clusters forward,
- keep URL/query units together,
- keep numeric time ranges coherent,
- keep Arabic punctuation-plus-mark clusters coherent,
- compile hard-break chunks for `pre-wrap` (`src/analysis.ts:219-319`, `src/analysis.ts:396-680`, `src/analysis.ts:682-979`).

This stage is where many browser-parity fixes actually belong. The research log says that repeatedly: better preprocessing held up more reliably than increasingly clever runtime correction (`RESEARCH.md:82-96`, `RESEARCH.md:161-173`, `RESEARCH.md:175-207`, `RESEARCH.md:214-229`, `RESEARCH.md:326-335`).

### Stage C: measure and compile prepared state

Now `measureAnalysis(...)` turns the analysis result into numeric prepared arrays:

- widths,
- fit advances,
- paint advances,
- breakable grapheme widths,
- breakable prefix widths,
- chunk boundaries,
- optional bidi segment levels (`src/layout.ts:191-391`).

This is the stage that gives Pretext its runtime performance. Once this compilation is done, repeated layout no longer needs:

- DOM,
- canvas,
- strings,
- or extra allocations in the hot path (`src/layout.ts:486-500`, `STATUS.md:39-42`).

### Stage D: layout with arithmetic only

The line walker iterates the prepared arrays at a requested width. It keeps track of:

- current line width,
- whether a line has content,
- pending break opportunities,
- current chunk,
- current grapheme cursor for breakable segments (`src/line-break.ts:133-138`, `src/line-break.ts:368-655`, `src/line-break.ts:657-1056`).

That is the part currently mirrored in AssemblyScript.

### Stage E: optional materialization

For rich APIs, the system later reconstructs line text from segment arrays and grapheme caches (`src/layout.ts:542-705`).

This is why the existing WASM port is insufficient for full rendering even if line count parity is perfect.

## Why the current WASM port stops where it does

The current port stopped at the line walker for good architectural reasons:

- that part is numeric and deterministic,
- it is the resize hot path,
- it is the easiest stage to move into WASM without choosing a new shaping/measurement runtime.

This aligns with the repo's long-running design rule:

- do not put measurement back in `layout()`,
- keep `layout()` simple and allocation-light (`TODO.md:13-14`, `TODO.md:23-24`, `RESEARCH.md:20-38`, `RESEARCH.md:161-173`).

So the current partial port is not a failure. It is an honest first stage.

## Target Architecture For A Portable Browser Plus WASI Pipeline

The recommended design is a host-capability architecture, not a browser-only architecture and not a monolithic pure-WASM architecture.

## Proposed layering

```text
host runtime
  - segmentation capability (initially JS/Intl.Segmenter)
  - measurement capability (DOM canvas by default, other hosts later)
  - optional bidi / text materialization support

portable Pretext driver
  - prepares analysis IR
  - batches measurement requests
  - invokes WASM compiler / layout core

AssemblyScript/WASM core
  - compiles prepared numeric state
  - counts lines
  - computes height
  - walks line ranges
  - later: rich streaming cursors
```

This gives the project a usable portability story without forcing the hardest Unicode work into AssemblyScript on day one.

## Recommended API seams

### Host measurement provider

Start by making measurement explicit.

```ts
type MeasurementRequest = {
  id: number
  font: string
  text: string
}

type MeasurementProvider = {
  measureBatch(requests: readonly MeasurementRequest[]): Promise<readonly number[]> | readonly number[]
  kind: 'dom-canvas' | 'offscreen-canvas' | 'host-import' | 'custom'
}
```

Why batch?

- current `prepare()` repeatedly measures many related strings,
- grapheme and prefix widths create many sub-measurements,
- a per-string host import would make boundary overhead dominate.

### Host segmentation provider or analysis IR

For portability, make a deliberate choice:

1. **Short-term recommendation**
   Keep analysis in the host language and define an analysis IR boundary.

2. **Long-term optional path**
   Port analysis into AssemblyScript only after the boundary is stable.

Suggested IR shape:

```ts
type AnalysisSegment = {
  text: string
  start: number
  kind: SegmentBreakKind
  isWordLike: boolean
}

type AnalysisChunk = {
  startSegmentIndex: number
  endSegmentIndex: number
  consumedEndSegmentIndex: number
}

type AnalysisIR = {
  normalized: string
  segments: readonly AnalysisSegment[]
  chunks: readonly AnalysisChunk[]
}
```

That matches the current `TextAnalysis` structure closely enough to avoid conceptual drift (`src/analysis.ts:20-34`).

### WASM compiler/runtime surface

The current `createPreparedState(...)` ABI is too low-level for a portable raw-text pipeline and too narrow for rich APIs. Evolve it rather than replacing it immediately.

Suggested phases:

1. keep current numeric upload ABI for compatibility;
2. add a higher-level "compile prepared state from analyzed + measured data" ABI;
3. add line-range outputs for rich layout.

Example target surface:

```ts
type PortablePreparedHandle = number

interface PortableWasmLayout {
  compilePrepared(input: CompiledPreparedInput): PortablePreparedHandle
  countLines(handle: PortablePreparedHandle, width: number): number
  layoutHeight(handle: PortablePreparedHandle, width: number, lineHeight: number): number
  walkLines(handle: PortablePreparedHandle, width: number): LineRangeBuffer
  freePrepared(handle: PortablePreparedHandle): void
  reset(): void
}
```

Where `CompiledPreparedInput` contains everything the current JS `measureAnalysis(...)` creates.

## Default Browser Path

The default browser adapter should remain boring:

- analysis uses current `src/analysis.ts`,
- measurement uses current canvas-backed `src/measurement.ts`,
- the host driver batches widths and calls into WASM,
- the default public ergonomic API can still expose `prepare(text, font, options?)`.

This preserves current behavior while making the portability boundary explicit.

## WASI Path

A WASI deployment will not have DOM canvas. That is fine if the architecture says:

- measurement is a host capability,
- browser DOM measurement is only one default provider.

Possible host-side measurement providers for WASI-like environments include:

- a canvas/shaping service in the embedding host,
- a graphics/text subsystem such as Skia/Pango/HarfBuzz in the host application,
- a precomputed width service for constrained font inventories.

The important repo-level rule is not "must use DOM everywhere." The rule is:

- do not bake one non-browser measurement backend into the core as if it were universally equivalent to the browser path.

The research log already records that a HarfBuzz probe path was useful for research but not good enough to become the main runtime direction (`RESEARCH.md:147-159`). That is exactly why measurement should become a host boundary rather than a new hard-coded core dependency.

## What To Port Next, In Order

The correct next steps are not "port files in import order." They are "port layers in architectural order."

## Phase 1: Productize the current partial port

Goal: make the current numeric WASM path well-tested and explicitly supported.

Files:

- `assembly/pretext-layout.ts`
- `src/wasm-layout.ts`
- `pages/demos/explorer-wasm.ts`
- `src/layout.test.ts`
- maybe a new `src/wasm-layout.test.ts`

Work:

- add automated parity tests for JS count vs WASM count on the same prepared states;
- add tests for simple path and general path;
- add tests covering tabs, hard breaks, soft hyphens, and breakable grapheme runs;
- keep the current upload ABI stable.

Why first:

- it converts the current demo-quality port into a real maintained subsystem,
- it gives a safety net before expanding the ABI.

## Phase 2: Add missing numeric data for rich geometry

Goal: let WASM return line ranges and widths, not only counts.

Files:

- `assembly/pretext-layout.ts`
- `src/wasm-layout.ts`
- `src/line-break.ts`

Work:

- add `lineEndPaintAdvances` to the WASM prepared state;
- port or adapt the line-walking logic needed to emit line ranges;
- add a buffer-based or callback-based API for line range output;
- keep materialized text construction on the host initially.

Why:

- line ranges are the minimum useful rich output,
- they unlock `walkLineRanges()` and a host-side `layoutNextLine()` bridge without immediately porting string materialization.

## Phase 3: Extract a portable measurement provider interface in JavaScript

Goal: stop hard-coding DOM/canvas assumptions into the core `prepare()` path.

Files:

- `src/measurement.ts`
- `src/layout.ts`
- maybe new `src/measurement-provider.ts`

Work:

- introduce `MeasurementProvider`;
- implement `createDomMeasurementProvider()` using current measurement logic;
- refactor `measureAnalysis(...)` so it can consume a provider instead of reaching for global canvas state directly;
- keep browser behavior identical by default.

Why:

- this is the first real step toward WASI support,
- it isolates measurement without demanding an analysis port yet.

## Phase 4: Introduce an analysis IR boundary

Goal: make it possible to feed WASM compiled prepared input from non-browser hosts.

Files:

- `src/analysis.ts`
- `src/layout.ts`
- `src/wasm-layout.ts`
- new interop types file if needed

Work:

- define `AnalysisIR` and `CompiledPreparedInput`;
- add a helper like `prepareFromAnalysis(...)` or `compilePreparedFromAnalysis(...)`;
- separate "analyze text" from "measure and compile prepared state" more explicitly.

Why:

- once analysis becomes a named IR, hosts can choose whether the analysis happens in JS, in another host language, or later in WASM.

## Phase 5: Port prepared-state compilation into AssemblyScript

Goal: move more of `measureAnalysis(...)` into the WASM core while still letting the host supply measurements.

Files:

- `assembly/pretext-layout.ts`
- `src/layout.ts`
- `src/wasm-layout.ts`

Work:

- port data-compilation logic that turns measured analysis segments into prepared numeric arrays;
- keep host measurement results as input;
- keep the JS path as the reference until parity is proven.

Why:

- this yields a much more complete engine core in WASM,
- but it avoids the hardest Unicode/runtime dependencies.

## Phase 6: Decide whether to port `analysis.ts`

Goal: only if needed, support a raw-text-to-layout API whose semantic preprocessing lives in WASM.

Files:

- `assembly/pretext-layout.ts` or new AssemblyScript analysis modules
- likely generated Unicode data files

Work:

- replace or emulate `Intl.Segmenter`,
- port merge rules from `src/analysis.ts`,
- prove parity against the JS reference implementation.

Why last:

- this is the most expensive part,
- it is easy to underestimate,
- the project may not need it if host-side analysis is acceptable for real deployments.

## Pseudocode For The Recommended Portable Flow

### Browser default

```ts
function preparePortable(text: string, font: string, options?: PrepareOptions): PreparedHandle {
  const engineProfile = getEngineProfile()
  const analysis = analyzeText(text, engineProfile, options?.whiteSpace)
  const measurementRequests = buildMeasurementRequests(analysis, font, engineProfile)
  const widths = domMeasurementProvider.measureBatch(measurementRequests)
  const compiled = compilePreparedInput(analysis, widths, font, engineProfile)
  return wasm.compilePrepared(compiled)
}
```

### WASI host

```ts
function preparePortableOnHost(text: string, font: string, options?: PrepareOptions): PreparedHandle {
  const analysis = hostSegmentAndNormalize(text, options)
  const measurementPlan = buildMeasurementPlan(analysis, font)
  const widths = wasiTextMeasurer.measureBatch(measurementPlan)
  const compiled = compilePreparedInput(analysis, widths, font, hostEngineProfile())
  return wasm.compilePrepared(compiled)
}
```

### Later richer line API

```ts
function layoutWithRanges(handle: PreparedHandle, width: number): LineRange[] {
  const buffer = wasm.walkLines(handle, width)
  return decodeLineRangeBuffer(buffer)
}

function materializeLines(handle: PreparedHandle, width: number, segments: string[]): LayoutLine[] {
  const ranges = layoutWithRanges(handle, width)
  return ranges.map(range => materializeLineText(segments, range))
}
```

## Risks And Tradeoffs

## Risk 1: treating "measurement" as the only missing dependency

This is the biggest planning risk. The analysis layer is also a portability dependency because it relies on `Intl.Segmenter` and many repo-specific preprocessing rules (`src/analysis.ts:76-95`, `src/analysis.ts:783-1007`).

If the project plans only for a measurement callback, it will discover too late that raw-text entry is still JS-only.

## Risk 2: boundary overhead

If the host/WASM seam is too chatty, the overhead of repeated host calls could erase the benefit of the WASM port. That is why batched measurement and compiled IR boundaries matter.

## Risk 3: divergence between JS and WASM semantics

The JS engine is still the correctness reference. Any AssemblyScript expansion should be validated against:

- JS unit tests,
- browser accuracy checkers,
- current benchmark snapshots,
- explicit JS-vs-WASM parity tests.

Without that, it is easy to produce a fast but semantically incomplete fork.

## Risk 4: over-porting bidi too early

`src/bidi.ts` is rich-path metadata only. The hot line breaker does not consume it (`src/bidi.ts:1-5`). A portable height-prediction pipeline does not need bidi first. Port it only when rich rendering needs it.

## Risk 5: choosing one non-browser backend as "the portable truth"

The research log already warns against mistaking a useful research backend for the new runtime center of gravity (`RESEARCH.md:147-159`). The correct abstraction is a host measurement capability, not a single blessed replacement for the browser font engine.

## Alternatives Considered

## Alternative A: Port only the line walker and stop

This is basically the current state.

Pros:

- low implementation risk,
- preserves hot-path win,
- already useful for repeated resize workloads.

Cons:

- not enough for raw-text portability,
- not enough for WASI story,
- still demo-shaped rather than full subsystem.

Verdict: keep as the baseline, but not the final target.

## Alternative B: Port everything into AssemblyScript immediately

Pros:

- conceptually clean if it worked,
- would maximize self-containment.

Cons:

- replaces `Intl.Segmenter`,
- re-implements complex Unicode/script behavior,
- likely creates long parity/debug cycles,
- easy to spend months before obtaining practical value.

Verdict: wrong first move.

## Alternative C: Keep analysis and measurement in the host permanently, only port numeric compilation and layout

Pros:

- fastest path to browser-plus-WASI portability,
- avoids reimplementing `Intl.Segmenter`,
- keeps host-specific measurement where it belongs.

Cons:

- raw-text-to-layout is not "pure WASM",
- requires careful ABI design between host and WASM.

Verdict: best near-term architecture.

## Concrete File-Level Guide For A New Intern

If an intern were picking this work up tomorrow, the reading and modification order should be:

1. `README.md`
   Understand the public contract and stated scope.
2. `src/layout.ts`
   Understand what "prepared" means and where the analysis/measurement seam lives.
3. `src/analysis.ts`
   Understand why raw-text portability is more than just measurement.
4. `src/measurement.ts`
   Understand current browser assumptions.
5. `src/line-break.ts`
   Understand the reference arithmetic behavior.
6. `assembly/pretext-layout.ts`
   Compare what is already ported and what data is missing.
7. `src/wasm-layout.ts`
   Understand the upload/flattening boundary.
8. `pages/demos/explorer-wasm.ts` and `.html`
   Understand current intended user-facing scope.
9. `src/layout.test.ts`
   Understand where automated coverage exists and where it does not.

When making changes:

- never change the JS reference behavior and the WASM path simultaneously without a parity test;
- never move measurement back into the layout hot path;
- keep line-count-only and rich-line features conceptually separate;
- prefer staged refactors that expose boundaries before moving code across those boundaries.

## Recommended Immediate Deliverables After This Ticket

The most valuable next implementation tasks are:

1. add automated JS-vs-WASM parity tests for count and height;
2. extend the WASM prepared state to include paint-advance data;
3. extract a `MeasurementProvider` interface from `src/measurement.ts`;
4. add an explicit analysis IR type and a `prepareFromAnalysis`-style entrypoint;
5. only then decide whether more of `measureAnalysis(...)` should move into AssemblyScript.

That sequence gets the project materially closer to a portable render pipeline without prematurely reimplementing Unicode segmentation.

## References

- [README.md](../../../../../../README.md)
- [STATUS.md](../../../../../../STATUS.md)
- [RESEARCH.md](../../../../../../RESEARCH.md)
- [TODO.md](../../../../../../TODO.md)
- [package.json](../../../../../../package.json)
- [src/layout.ts](../../../../../../src/layout.ts)
- [src/analysis.ts](../../../../../../src/analysis.ts)
- [src/measurement.ts](../../../../../../src/measurement.ts)
- [src/line-break.ts](../../../../../../src/line-break.ts)
- [src/bidi.ts](../../../../../../src/bidi.ts)
- [src/wasm-layout.ts](../../../../../../src/wasm-layout.ts)
- [src/generated/pretext-layout.d.ts](../../../../../../src/generated/pretext-layout.d.ts)
- [assembly/pretext-layout.ts](../../../../../../assembly/pretext-layout.ts)
- [pages/demos/explorer-wasm.ts](../../../../../../pages/demos/explorer-wasm.ts)
- [pages/demos/explorer-wasm.html](../../../../../../pages/demos/explorer-wasm.html)
- [scripts/build-wasm.mjs](../../../../../../scripts/build-wasm.mjs)
- [src/layout.test.ts](../../../../../../src/layout.test.ts)
