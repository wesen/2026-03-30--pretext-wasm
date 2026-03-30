---
Title: Investigation diary
Ticket: PRETEXT-20260330--interactive-article-measurement-ts
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: reference
Intent: long-term
Owners: []
RelatedFiles:
    - Path: RESEARCH.md
      Note: Measurement rationale and emoji correction evidence used during the investigation
    - Path: src/layout.ts
      Note: Prepare integration path referenced during the investigation
    - Path: src/measurement.ts
      Note: Main evidence file inspected during the ticket investigation
ExternalSources: []
Summary: Chronological diary for researching and authoring the measurement.ts interactive article ticket.
LastUpdated: 2026-03-30T08:38:40.92944201-04:00
WhatFor: Capture the investigation process, evidence gathered, and delivery steps for the measurement.ts article-design ticket.
WhenToUse: Use when continuing the measurement article work, reviewing commands run, or checking what informed the current design brief.
---


# Investigation diary

## Goal

Capture the concrete investigation and documentation steps behind the `measurement.ts` interactive-article ticket so later contributors can understand how the guide was derived and how to verify the published bundle.

## Context

This ticket documents a future interactive article about how Pretext measures text without DOM layout. It does not change runtime behavior. The evidence comes from `src/measurement.ts`, the `prepare()` integration path in `src/layout.ts`, the public architecture notes in `README.md`, the research log, and the current explorer demo.

## Quick Reference

Key ticket paths:

- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/index.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/reference/01-investigation-diary.md`

Key evidence files:

- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/measurement.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/RESEARCH.md`

## Step 1: Create The Ticket And Map The Measurement Story

I created the ticket workspace, then inspected the measurement and layout files to map the actual phases in the current engine. The key architectural point was clear quickly: measurement is not just a direct call to `ctx.measureText()`. It is a layered system for collecting browser-grounded width facts, caching them, and correcting them where browser behavior diverges.

That meant the article brief needed to emphasize both the simple core idea and the corrective layers. Without the first, the story becomes obscure. Without the second, it becomes misleading.

### Prompt Context

**User prompt (verbatim):**
"Create two tickets where we want to design interactive articles about the analysis.ts and measurement.ts algorithms.

Create the tickets and in each store a detailed analysis of the algorithms and pieces at play, so that a UI/UX designer and technical writer can then flesh it out to a detailed technical interactive blog post.

Create detailed analysis / design / implementation guide (for the demos) guides that are very detailed for the UX/writer team, explaining all the parts of the system needed to understand what it is, with prose paragraphs and bullet point sand pseudocode and diagrams and api references and file
  references.
  They should be very clear and detailed. Store them in the respective tickets and the nupload to remarkable."

**Assistant interpretation:** Create a dedicated docmgr ticket for the `measurement.ts` article, write a long-form UX/writer-facing design brief inside it, keep a detailed diary, then validate and publish the ticket bundle.

**Inferred user intent:** Build a strong planning asset so a later UX or writer team can produce a technically correct interactive article about Pretext's measurement pipeline without redoing the repo investigation.

**Commit (code):** N/A

### What I did

- Created the ticket: `PRETEXT-20260330--interactive-article-measurement-ts`.
- Added the design doc and diary docs.
- Inspected:
  - `src/measurement.ts`
  - `src/layout.ts`
  - `pages/demos/explorer.ts`
  - `pages/demos/explorer.html`
  - `README.md`
  - `RESEARCH.md`
  - `pages/demos/editorial-engine.ts`
- Identified the strongest article-worthy concepts:
  - canvas as ground truth,
  - font-keyed caches,
  - engine profile flags,
  - emoji correction,
  - grapheme and prefix widths.

Commands run:

```bash
docmgr ticket create-ticket --ticket PRETEXT-20260330--interactive-article-measurement-ts --title "Interactive article design for Pretext measurement.ts" --topics pretext,text-layout,browser-accuracy
docmgr doc add --ticket PRETEXT-20260330--interactive-article-measurement-ts --doc-type design-doc --title "Interactive article guide for measurement.ts algorithms"
docmgr doc add --ticket PRETEXT-20260330--interactive-article-measurement-ts --doc-type reference --title "Investigation diary"
rg -n "analysis\\.ts|measurement\\.ts|interactive|explorer|editorial|algorithm|measurement" README.md DEVELOPMENT.md RESEARCH.md TODO.md pages src
nl -ba src/measurement.ts | sed -n '1,260p'
nl -ba src/layout.ts | sed -n '1,260p'
nl -ba pages/demos/explorer.ts | sed -n '150,250p'
nl -ba pages/demos/explorer.html | sed -n '430,560p'
nl -ba pages/demos/editorial-engine.ts | sed -n '170,235p'
```

### Why

- The user asked for a detailed guide that a UX or writer team could directly use.
- Measurement needed to be explained as both a numeric system and an architectural boundary.
- The current demo and docs provide ingredients but not a complete article plan.

### What worked

- `src/measurement.ts` is compact and maps naturally to article scenes.
- `RESEARCH.md` provides strong evidence for why the architecture exists, especially the DOM-measurement and emoji-correction discoveries.
- The existing width-bars demo is a strong seed for a richer measurement instrument panel.

### What didn't work

- The generated docs were empty templates and had to be replaced entirely.
- The current explorer measurement demo is too minimal to serve as a full article brief on its own.

### What I learned

- The best measurement story is layered:
  - basic canvas measurement,
  - cached widths,
  - correction layers,
  - derived sub-widths for narrow wrapping.
- The emoji correction path is the most vivid concrete example of the repo's philosophy: small, justified fixes outside the hot path.
- Prefix widths are especially important to explain because they prevent later line-break behavior from feeling magical.

### What was tricky to build

- The tricky part was explaining runtime or browser-specific switches without turning the article into a compatibility taxonomy. The fix was to treat `EngineProfile` as a compact bundle of observed measurement-related preferences rather than a general browser-support matrix.

### What warrants a second pair of eyes

- Whether the future article demo should expose private measurement internals directly.
- Whether the final article should include live DOM-vs-canvas measurement, given that the repo tries to avoid DOM measurement in product paths.

### What should be done in the future

- Build a measurement trace helper for article demos if direct imports from internals feel too brittle.
- Review the first UI pass to ensure the visual explanation does not imply unsupported server-side guarantees.

### Code review instructions

- Start with `src/measurement.ts` top to bottom.
- Then inspect the `measureAnalysis()` path in `src/layout.ts`.
- Use the explorer measurement demo as the baseline for future expansion.

### Technical details

Most relevant code anchors:

- `src/measurement.ts:27-63`
- `src/measurement.ts:65-101`
- `src/measurement.ts:123-172`
- `src/measurement.ts:174-225`
- `src/layout.ts:191-260`
- `pages/demos/explorer.ts:199-244`

## Step 2: Validate The Ticket And Publish The Bundle

Once the design guide and diary were written, I switched to publication work. This step attached the supporting file relationships, ran `docmgr doctor`, checked the reMarkable toolchain, performed a dry-run upload, completed the real upload, and verified the cloud destination.

Like the analysis ticket, this step also exposed the same quoting pitfall with `docmgr doc relate`. The first unquoted attempt failed with `Too many arguments`; the quoted re-run succeeded and is the version worth copying in future work.

### Prompt Context

**User prompt (verbatim):** (same as Step 1)

**Assistant interpretation:** Finish the measurement ticket as a proper deliverable by validating metadata, recording the source relationships, and publishing a stable bundle to reMarkable.

**Inferred user intent:** Ensure the measurement article brief is not only written but also organized and delivered where the intended readers can review it.

**Commit (code):** N/A

### What I did

- Related the design doc and diary to the main source files.
- Updated the ticket changelog.
- Ran `docmgr doctor --ticket PRETEXT-20260330--interactive-article-measurement-ts --stale-after 30`.
- Checked `remarquee status` and `remarquee cloud account --non-interactive`.
- Ran a dry-run bundle upload.
- Uploaded the bundle to `/ai/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts`.
- Verified the remote listing.

Commands run:

```bash
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/measurement.ts:Primary algorithm source for canvas measurement, caches, profiles, emoji correction, and grapheme widths" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Shows how measurement integrates into prepare() and prepared width arrays" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Existing measurement bars demo seed and rendering patterns" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.html:Current article-like framing and measurement section structure" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/editorial-engine.ts:Long-form prose that frames the cost and importance of DOM-free measurement" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/README.md:Public architecture framing for prepare() and layout()" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/RESEARCH.md:Historical rationale for measurement-stage design choices and emoji correction"
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/reference/01-investigation-diary.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/measurement.ts:Main evidence file inspected during the ticket investigation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Prepare integration path referenced during the investigation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/RESEARCH.md:Measurement rationale and emoji correction evidence used during the investigation"
docmgr changelog update --ticket PRETEXT-20260330--interactive-article-measurement-ts --entry "Added a detailed UX/writer implementation guide and investigation diary for an interactive article about src/measurement.ts, including measurement architecture, correction layers, demo modules, pseudocode, and file-backed references." --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md:Primary deliverable for the ticket" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/reference/01-investigation-diary.md:Chronological record of the investigation and authoring work"
docmgr doctor --ticket PRETEXT-20260330--interactive-article-measurement-ts --stale-after 30
remarquee status
remarquee cloud account --non-interactive
remarquee upload bundle --dry-run /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/reference/01-investigation-diary.md --name "PRETEXT-20260330 Measurement.ts Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts --toc-depth 2
remarquee upload bundle /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/reference/01-investigation-diary.md --name "PRETEXT-20260330 Measurement.ts Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts --toc-depth 2
remarquee cloud ls /ai/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts --long --non-interactive
```

### Why

- The user explicitly asked for ticket storage plus reMarkable delivery.
- Validation and remote verification are the difference between "written" and "handed off."
- The measurement article includes many subtle claims, so keeping the source relationships attached is useful for future review.

### What worked

- `docmgr doctor` passed cleanly.
- The dry-run bundle produced the expected document list and destination.
- The actual upload succeeded and the cloud listing showed the expected file.

### What didn't work

- An early unquoted `docmgr doc relate` command failed with:

```text
Too many arguments
Error: Too many arguments
```

- The upload completed successfully but emitted transient warnings:

```text
WARNING: 2026/03/30 08:55:30 apictx.go:259: remote tree has changed, refresh the file tree
WARNING: 2026/03/30 08:55:38 apictx.go:259: remote tree has changed, refresh the file tree
```

These warnings did not block the upload.

### What I learned

- Quoted `--file-note "path:reason"` pairs are the safe default for `docmgr doc relate`.
- `remarquee` may warn about remote tree refresh during upload while still completing successfully.

### What was tricky to build

- The tricky part was not the content itself, but keeping the final artifact coherent across two systems: docmgr for local knowledge management and reMarkable for final delivery. The measurement ticket in particular benefits from that discipline because its guidance leans heavily on architecture and evidence, not just prose.

### What warrants a second pair of eyes

- A visual PDF sanity pass on the reMarkable-rendered output is still worthwhile, even though the markdown, metadata, and remote listing are all correct.

### What should be done in the future

- If measurement-focused follow-up docs are added, keep the upload bundle intentional and avoid letting the final PDF become a grab bag of loosely related notes.

### Code review instructions

- Review the design doc for algorithm fidelity and clarity.
- Confirm the diary captures the validation and upload path accurately.
- Verify the remote file name and folder against the ticket id.

### Technical details

Validation result:

```text
## Doctor Report (1 findings)

### PRETEXT-20260330--interactive-article-measurement-ts

- ✅ All checks passed
```

Remote verification:

```text
[f]	PRETEXT-20260330 Measurement.ts Interactive Article
```

## Step 3: Implement The Interactive Measurement-Explorer Demo Page

After the design doc and ticket were complete, the next step was to build the actual interactive demo page described in the brief. The goal was to create a self-contained article-style page that walks the reader through every stage of `measurement.ts` with live, editable demos.

### Prompt Context

**User prompt (verbatim):** "Now do it for @ttmp/2026/03/30/PRETEXT-20260330--interactive-article-measurement-ts--interactive-article-design-for-pretext-measurement-ts/ in a similar fashion."

**Assistant interpretation:** Build the interactive demo page from the design brief, following the analysis-explorer patterns but focused entirely on the measurement pipeline.

**Inferred user intent:** Turn the measurement design document into a working interactive article.

**Commit:** `f82aac4 :art: Add measurement-explorer interactive demo page`

### What I did

- Created `pages/demos/measurement-explorer.html` with full article structure, narrative prose, and CSS styling matching the existing explorer/analysis-explorer visual language.
- Created `pages/demos/measurement-explorer.ts` with eight interactive demo modules:
  1. **Canvas vs DOM** — benchmark comparing DOM reflow measurement against canvas.measureText() for 200 text blocks.
  2. **Cache warm-up** — cold vs warm cache visualization showing cache misses/hits/unique segments/total segments with clear/remeasure controls.
  3. **Engine profile** — shows the four runtime-detected EngineProfile flags for the current browser, with descriptions.
  4. **Segment widths** — segment chips with width bars; click a segment to see detailed breakdown including raw width, corrected width, emoji correction, CJK status, grapheme widths, and prefix widths.
  5. **Emoji correction microscope** — font-size slider comparing canvas vs DOM width for five different emoji (simple, rocket, heart with variation selector, flag, ZWJ family), showing the correction delta per emoji.
  6. **Grapheme vs prefix widths** — toggle between individual grapheme width bars and cumulative prefix width staircase, with sum-vs-total comparison showing floating-point error.
  7. **Prepared state inspector** — table showing every segment's text, kind, width, and breakability in the prepared arrays.
  8. **Bridge to layout** — live line-breaking with width slider, demonstrating that layout() runs purely from the cached measurements.
- Added the page to `pages/demos/index.html` as the second card after analysis-explorer.
- Imported measurement internals directly from `src/measurement.ts` (getMeasureContext, getSegmentMetrics, getEngineProfile, getFontMeasurementState, getCorrectedSegmentWidth, getSegmentGraphemeWidths, getSegmentGraphemePrefixWidths, etc.) for the detailed inspection demos.

### Why

- The design doc specified these demo modules (A through E plus bridge).
- Importing measurement internals directly was the fastest path and acceptable since the demo is presentation-layer code, not the library's public API.
- The emoji correction microscope is the "flagship demo" the design doc called for — it's concrete, surprising, and easy to visualize.

### What worked

- The measurement.ts exports are well-structured enough that every demo module could be built by importing the actual functions rather than duplicating logic.
- The emoji correction comparison produces visually interesting results showing real canvas-vs-DOM discrepancies, especially at small font sizes.
- The grapheme-vs-prefix width comparison clearly demonstrates floating-point error accumulation, which validates the design doc's claim about why both representations exist.
- TypeScript check passed cleanly after fixing unused imports and variables.
- The page loads and serves correctly from `bun start`.

### What didn't work

- Initial TypeScript had six errors: unused imports (`prepare`, `layout`, `PreparedText`, `parseFontSize`), an unused `width` variable in the detail panel, and an unused `maxW` in the emoji demo. All were fixed before commit.

### What I learned

- The emoji correction demo is genuinely interesting across different emoji types — ZWJ family emoji, flag emoji, and simple emoji all show different correction patterns.
- The cache warm-up demo is a simple but effective way to show the value of the two-level cache.
- Engine profile detection is a subtle but important piece that readers need to understand measurement is not "one width fits all browsers."

### What was tricky to build

- The segment detail panel (click-to-inspect) needed to carefully import and call the measurement functions in the right order to show raw vs corrected width, grapheme splits, and prefix splits for a single selected segment.
- The emoji correction demo measures each emoji in both canvas and a temporary DOM span at the current font size, which requires careful DOM cleanup.

### What warrants a second pair of eyes

- Whether the cache simulation accurately represents the real cold/warm behavior, since we can't directly observe the internal cache state without modifying the library.
- Whether the emoji correction results are interesting enough on Safari (where correction is typically zero) to warrant the demo space.

### What should be done in the future

- Consider adding a "multi-font" mode to the cache demo showing how different fonts maintain separate caches.
- The emoji correction demo could add a note explaining which browsers show non-zero correction.
- The grapheme/prefix demo could add a comparison mode showing both visualizations side by side.

### Code review instructions

- Start with `pages/demos/measurement-explorer.html` for the article structure and narrative.
- Then review `pages/demos/measurement-explorer.ts` for the demo implementations.
- Pay special attention to the emoji correction demo — verify it produces reasonable results in Chrome and Safari.
- Check that the measurement.ts imports are used correctly.

### Technical details

Files created:
- `pages/demos/measurement-explorer.html` (~27KB)
- `pages/demos/measurement-explorer.ts` (~24KB)

Files modified:
- `pages/demos/index.html` — added measurement-explorer card after analysis-explorer
- Ticket `tasks.md` — marked implementation tasks complete

## Usage Examples

Use this diary when:

- extending the measurement article brief,
- tracing the origin of the proposed demo modules,
- checking which files informed the article architecture,
- or continuing the ticket after a pause.

## Related

- `../design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md`
- `../index.md`
