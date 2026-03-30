---
Title: Investigation diary
Ticket: PRETEXT-20260330--interactive-article-arithmetic-layout
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: reference
Intent: long-term
Owners: []
RelatedFiles:
    - Path: pages/demos/dynamic-layout.ts
      Note: Variable-width userland example referenced during the investigation
    - Path: pages/demos/explorer.ts
      Note: Demo implementation evidence used to shape the article brief
    - Path: src/layout.ts
      Note: Main public-layout evidence inspected during the ticket investigation
    - Path: src/line-break.ts
      Note: Main arithmetic-layout evidence inspected during the ticket investigation
ExternalSources: []
Summary: Chronological diary for researching and authoring the arithmetic-layout interactive article ticket.
LastUpdated: 2026-03-30T09:01:00-04:00
WhatFor: Capture the investigation process, evidence gathered, and delivery steps for the arithmetic-layout article-design ticket.
WhenToUse: Use when continuing the arithmetic-layout article work, reviewing commands run, or checking what informed the current design brief.
---


# Investigation diary

## Goal

Capture the concrete investigation and documentation steps behind the arithmetic-layout interactive-article ticket so later contributors can see what was inspected, why the design brief takes its current shape, and how to validate the final delivery.

## Context

This ticket documents the part of Pretext that turns prepared widths into actual line decisions. The main source files are `src/layout.ts` and `src/line-break.ts`, with the explorer and dynamic-layout demos providing the main userland examples. The work is documentation and handoff design, not a runtime code change.

## Quick Reference

Key ticket paths:

- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/index.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/reference/01-investigation-diary.md`

Key evidence files:

- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/line-break.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/dynamic-layout.ts`

## Step 1: Create The Ticket And Map The Arithmetic Layout Story

I created the ticket workspace and then inspected the layout and line-break files with the demos that already expose fixed-width line breaking, shrink-wrap, and obstacle-aware flow. The key conclusion was that the article should not simply say "layout sums widths." The real story is a compact state machine with two execution modes, explicit pending break state, special handling for soft hyphens and tabs, and a family of APIs layered over the same line-boundary logic.

That pushed the brief toward a stronger structure: start from the prepared arrays, show the walker state, then graduate into the richer APIs and product-level capabilities. The writer or designer should not have to infer that structure from the code alone.

### Prompt Context

**User prompt (verbatim):** "now do the same for the arithmetic layout part of the system."

**Assistant interpretation:** Create a new docmgr ticket for the arithmetic layout engine, write a detailed UX or writer-facing interactive article guide and diary, then validate and publish the bundle to reMarkable.

**Inferred user intent:** Extend the same article-planning treatment given to `analysis.ts` and `measurement.ts` to the hot arithmetic line-layout engine.

**Commit (code):** N/A

### What I did

- Created the ticket: `PRETEXT-20260330--interactive-article-arithmetic-layout`.
- Added the design doc and diary documents.
- Inspected:
  - `src/layout.ts`
  - `src/line-break.ts`
  - `pages/demos/explorer.ts`
  - `pages/demos/explorer.html`
  - `pages/demos/dynamic-layout.ts`
  - `pages/demos/editorial-engine.ts`
  - `README.md`
  - `RESEARCH.md`
  - `TODO.md`
- Identified the main concepts that need to anchor the article:
  - prepared layout arrays,
  - simple vs general line walkers,
  - pending break state,
  - fit width vs paint width,
  - internal grapheme breaking,
  - soft hyphen handling,
  - streaming line APIs for variable-width userland layout.

Commands run:

```bash
docmgr ticket create-ticket --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --title "Interactive article design for Pretext arithmetic layout" --topics pretext,text-layout,browser-accuracy
docmgr doc add --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --doc-type design-doc --title "Interactive article guide for arithmetic layout algorithms"
docmgr doc add --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --doc-type reference --title "Investigation diary"
wc -l src/layout.ts src/line-break.ts pages/demos/explorer.ts pages/demos/explorer.html pages/demos/dynamic-layout.ts README.md RESEARCH.md
rg -n "layout\\(|layoutWithLines|layoutNextLine|walkLineRanges|countPreparedLines|line-break|shrink|variable width|Line Breaking|Shrink Wrap|Variable Width|arithmetic" src pages README.md RESEARCH.md TODO.md
nl -ba src/layout.ts | sed -n '1,260p'
nl -ba src/layout.ts | sed -n '260,520p'
nl -ba src/layout.ts | sed -n '520,760p'
nl -ba src/line-break.ts | sed -n '1,240p'
nl -ba src/line-break.ts | sed -n '240,520p'
nl -ba src/line-break.ts | sed -n '520,820p'
nl -ba src/line-break.ts | sed -n '820,1080p'
nl -ba pages/demos/explorer.ts | sed -n '246,460p'
nl -ba pages/demos/explorer.html | sed -n '560,760p'
nl -ba pages/demos/dynamic-layout.ts | sed -n '200,360p'
nl -ba pages/demos/editorial-engine.ts | sed -n '188,220p'
```

### Why

- The user asked for the same style of ticketed article brief that already exists for analysis and measurement.
- The arithmetic layout engine is the core product payoff and deserves its own article rather than being a short appendix.
- The existing demos prove the capability, but they do not yet explain the state machine well enough for a UX or writer team.

### What worked

- `src/line-break.ts` is dense, but its major ideas cluster cleanly into article-worthy sections.
- The explorer and dynamic-layout demos already provide concrete scene material for fixed-width and variable-width layout.
- The repo's README and research log reinforce the hot-path framing well.

### What didn't work

- The generated ticket docs were empty templates and needed full replacement.
- The existing demos show outcomes but not the internal layout state, so the article brief needed to propose a presentation-layer trace model.

### What I learned

- The strongest story is the progression from prepared arrays to line decisions to user-facing capabilities.
- The fit-width vs paint-width distinction is one of the most important things to explain explicitly.
- `layoutNextLine()` is the best bridge between the arithmetic engine and editorial or obstacle-aware demos.

### What was tricky to build

- The main challenge was choosing the right abstraction level. If the brief stayed too high-level, it would collapse into generic claims about speed. If it stayed too code-close, it would become a guided source listing. The solution was to organize the brief around state-machine concepts and map each one to demos and code anchors.

### What warrants a second pair of eyes

- Whether the future article should expose a true trace helper from the engine or keep that entirely in presentation-layer code.
- Whether the fit-width vs paint-width explanation needs its own standalone demo or can live inside the main line-walker stepper.

### What should be done in the future

- When the article implementation starts, compare the first trace visualizer against real `layoutWithLines()` and `layoutNextLine()` results.
- Consider whether a debug-only trace export would make future educational demos easier without polluting the public API.

### Code review instructions

- Start with the design doc sections on prepared arrays, pending breaks, and the simple vs general path split.
- Then compare the proposed demo modules to the current explorer and dynamic-layout demos.
- Confirm that the file references and narrative claims line up with the current code.

### Technical details

Most relevant code anchors:

- `src/layout.ts:83-155`
- `src/layout.ts:486-705`
- `src/line-break.ts:133-655`
- `src/line-break.ts:657-1056`
- `pages/demos/explorer.ts:246-460`
- `pages/demos/dynamic-layout.ts:257-323`

## Step 2: Validate The Ticket And Publish The Bundle

After the design guide and diary were written, I moved into the same completion loop used for the earlier tickets: attach related-file metadata, update the changelog, run `docmgr doctor`, bundle the docs for reMarkable, upload them, and verify the remote folder. This step went more smoothly than the earlier tickets because the quoting pitfall on `docmgr doc relate` had already been learned and avoided.

The important outcome of this step is that the arithmetic-layout ticket is now not just a draft doc, but a clean, navigable docmgr artifact with a published reMarkable bundle. That makes it genuinely usable by a later UX or writer team rather than just present in the repo.

### Prompt Context

**User prompt (verbatim):** (same as Step 1)

**Assistant interpretation:** Finish the arithmetic-layout ticket as a proper deliverable by validating the metadata, recording the source relationships, and publishing the bundle to reMarkable.

**Inferred user intent:** Ensure the layout-engine article brief is stored, reviewable, and delivered in the same way as the previous tickets.

**Commit (code):** N/A

### What I did

- Related the design doc and diary to the key source files.
- Related the ticket index to the main implementation files.
- Updated the ticket changelog.
- Ran `docmgr doctor --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --stale-after 30`.
- Checked `remarquee status` and `remarquee cloud account --non-interactive`.
- Ran a dry-run bundle upload.
- Uploaded the bundle to `/ai/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout`.
- Verified the remote listing.

Commands run:

```bash
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Public layout APIs, prepared layout data, and rich-path materialization behavior" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/line-break.ts:Core arithmetic line-walking algorithms, simple and general paths, and streaming line iteration" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Existing line-breaking, shrink-wrap, and obstacle demos that seed the article scenes" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.html:Current article-like framing and layout-section structure" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/dynamic-layout.ts:Real consumer of layoutNextLine and walkLineRanges for variable-width editorial flow" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/editorial-engine.ts:Long-form prose explaining why arithmetic layout unlocks new UI capabilities" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/README.md:Public API and product framing for layout(), layoutWithLines(), walkLineRanges(), and layoutNextLine()" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/RESEARCH.md:Historical rationale for keeping layout arithmetic-only and out of the measurement path"
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/reference/01-investigation-diary.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Main public-layout evidence inspected during the ticket investigation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/line-break.ts:Main arithmetic-layout evidence inspected during the ticket investigation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Demo implementation evidence used to shape the article brief" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/dynamic-layout.ts:Variable-width userland example referenced during the investigation"
docmgr doc relate --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Primary public-layout implementation discussed by this ticket" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/line-break.ts:Primary arithmetic line-breaking implementation discussed by this ticket" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Current demo seed for the future interactive article"
docmgr changelog update --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --entry "Added a detailed UX/writer implementation guide and investigation diary for an interactive article about Pretext's arithmetic layout engine, covering the line-walker state machine, hot-path APIs, demo modules, and file-backed references." --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md:Primary deliverable for the ticket" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/reference/01-investigation-diary.md:Chronological record of the investigation and authoring work"
docmgr doctor --ticket PRETEXT-20260330--interactive-article-arithmetic-layout --stale-after 30
remarquee status
remarquee cloud account --non-interactive
remarquee upload bundle --dry-run /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/reference/01-investigation-diary.md --name "PRETEXT-20260330 Arithmetic Layout Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout --toc-depth 2
remarquee upload bundle /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/reference/01-investigation-diary.md --name "PRETEXT-20260330 Arithmetic Layout Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout --toc-depth 2
remarquee cloud ls /ai/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout --long --non-interactive
```

### Why

- The user asked to "do the same" as the prior tickets, which includes validation and reMarkable delivery.
- The arithmetic-layout brief depends heavily on code-backed claims, so related-file metadata is especially helpful here.
- The upload makes the ticket available in the review format the user requested.

### What worked

- `docmgr doctor` passed cleanly.
- The dry-run bundle output matched the intended document set and destination.
- The real upload completed successfully.
- The remote listing showed the expected file immediately.

### What didn't work

- Nothing substantial failed in this step. The completion path was clean.

### What I learned

- The arithmetic-layout ticket is easier to validate than the earlier ones once the docmgr relation quoting pattern is already established.
- The existing explorer and dynamic-layout demos give enough concrete anchors that the ticket can stay implementation-focused instead of speculative.

### What was tricky to build

- The main challenge remained conceptual rather than mechanical: making sure the ticket stayed centered on the line-walker state machine and did not drift back into re-explaining analysis or measurement. The validation and upload work itself was straightforward.

### What warrants a second pair of eyes

- A visual check of the rendered PDF on reMarkable is still useful, especially because this brief contains several diagrams and pseudocode blocks that benefit from a quick readability pass.

### What should be done in the future

- If a future article implementation adds a trace helper for the layout engine, record that decision back into this ticket so the article and the codebase stay aligned.

### Code review instructions

- Review the design doc's sections on pending breaks, fit-vs-paint widths, and the public API ladder.
- Confirm the diary reproduces the validation and upload path.
- Verify the remote folder and document name against the ticket id.

### Technical details

Validation result:

```text
## Doctor Report (1 findings)

### PRETEXT-20260330--interactive-article-arithmetic-layout

- ✅ All checks passed
```

Remote verification:

```text
[f]	PRETEXT-20260330 Arithmetic Layout Interactive Article
```

## Step 3: Implement The Interactive Layout-Explorer Demo Page

After the design doc and ticket were complete, the next step was to build the actual interactive demo page described in the brief. The goal was to create a self-contained article-style page that walks the reader through the arithmetic layout engine with live, editable demos.

### Prompt Context

**User prompt (verbatim):** "Now do the next @ttmp/2026/03/30/PRETEXT-20260330--interactive-article-arithmetic-layout--interactive-article-design-for-pretext-arithmetic-layout/ which is i think the next"

**Assistant interpretation:** Build the interactive demo page from the design brief, following the analysis-explorer and measurement-explorer patterns but focused on the arithmetic layout engine.

**Inferred user intent:** Turn the arithmetic layout design document into a working interactive article.

**Commit:** `c6ac56f :art: Add layout-explorer interactive demo page`

### What I did

- Created `pages/demos/layout-explorer.html` with full article structure, narrative prose, and CSS styling matching the existing explorer page visual language.
- Created `pages/demos/layout-explorer.ts` with seven interactive demo modules:
  1. **Live line breaking** — width slider with segment chips and line render, showing real-time reflow.
  2. **Fit width vs paint width** — per-segment comparison bars showing lineEndFitAdvance vs lineEndPaintAdvance for each segment, with paired ruler visualization.
  3. **Overwide word breaking** — single long word with width slider that crosses the threshold where internal grapheme-level breaks kick in.
  4. **Soft hyphen decisions** — slider crossing the activation threshold where the visible hyphen appears/disappears.
  5. **Shrink-wrap binary search** — animated binary search over layout() calls, showing each step with live text box width animation and log.
  6. **Variable-width obstacle flow** — draggable obstacle with canvas text rendering using layoutNextLine() per-line streaming.
  7. **API ladder benchmark** — performance comparison between layout(), walkLineRanges(), and layoutWithLines() on 200 texts × 3 widths.
- Added an API comparison table in the HTML showing the four public layout APIs, their return types, and use cases.
- Added the page to `pages/demos/index.html` as the third deep-dive card after measurement-explorer.

### Why

- The design doc specified modules A through F plus the API ladder.
- The fit-vs-paint demo accesses internal prepared data (lineEndFitAdvances, lineEndPaintAdvances) by casting to the internal type — this is presentation-layer code, not public API use.
- The shrink-wrap and variable-width demos reuse patterns from the existing explorer.ts but with cleaner isolation.

### What worked

- The layout.ts and line-break.ts public API is clean enough that all demos could be built using exported functions (layout, layoutWithLines, layoutNextLine, walkLineRanges, prepare, prepareWithSegments).
- The fit-vs-paint demo effectively shows the non-obvious distinction by using paired bars for each segment.
- TypeScript check passed cleanly on first try (only pre-existing warnings in unrelated files).
- The page loads and serves correctly from `bun start`.

### What I learned

- The fit-vs-paint distinction is one of the most visually interesting aspects of the layout engine — most segments have identical fit and paint advances, but spaces, tabs, and soft hyphens are where the difference matters.
- The API ladder benchmark clearly shows the cost difference between the hot path and richer APIs.

### What was tricky to build

- The fit-vs-paint demo needed to cast to internal prepared types to access lineEndFitAdvances and lineEndPaintAdvances, which are not part of the public API.
- The variable-width demo needed careful obstacle geometry calculations matching the existing explorer pattern.

### What warrants a second pair of eyes

- Whether the fit-vs-paint casting to internal types is acceptable for demo code.
- Whether the API ladder benchmark methodology is fair (same texts, same widths, sequential runs).

### What should be done in the future

- Consider adding a step-through mode to the line-breaking demo that advances one segment at a time, showing the running width accumulator and pending break state.
- The fit-vs-paint demo could add a specific example with tabs in pre-wrap mode.

### Code review instructions

- Start with `pages/demos/layout-explorer.html` for the article structure.
- Then review `pages/demos/layout-explorer.ts` for the demo implementations.
- Pay attention to the fit-vs-paint internal type casting.
- Verify the shrink-wrap animation produces sensible results.

### Technical details

Files created:
- `pages/demos/layout-explorer.html` (~24KB)
- `pages/demos/layout-explorer.ts` (~19KB)

Files modified:
- `pages/demos/index.html` — added layout-explorer card after measurement-explorer
- Ticket `tasks.md` — marked implementation tasks complete

## Usage Examples

Use this diary when:

- extending the arithmetic-layout article brief,
- reconstructing the reasoning behind the proposed demo modules,
- checking which files shaped the current narrative,
- or continuing the ticket after a pause.

## Related

- `../design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md`
- `../index.md`
