---
Title: Investigation diary
Ticket: PRETEXT-20260330--interactive-article-analysis-ts
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: reference
Intent: long-term
Owners: []
RelatedFiles:
    - Path: README.md
      Note: Public product framing referenced during the investigation
    - Path: pages/demos/explorer.ts
      Note: Demo implementation evidence used to shape the article brief
    - Path: src/analysis.ts
      Note: Main evidence file inspected during the ticket investigation
ExternalSources: []
Summary: Chronological diary for researching and authoring the analysis.ts interactive article ticket.
LastUpdated: 2026-03-30T08:38:38.746148971-04:00
WhatFor: Capture the investigation process, evidence gathered, and delivery steps for the analysis.ts article-design ticket.
WhenToUse: Use when continuing the analysis article work, reviewing commands run, or checking what informed the current design brief.
---


# Investigation diary

## Goal

Capture the concrete investigation and documentation steps behind the `analysis.ts` interactive-article ticket so a later contributor can see what was inspected, why the guide says what it says, and how to verify the final delivery.

## Context

This ticket is not changing library behavior. It is creating a detailed design and implementation brief for a future interactive technical article. The work therefore depends on repository evidence rather than new engine code. The main source files are `src/analysis.ts`, `src/layout.ts`, `pages/demos/explorer.ts`, and `pages/demos/explorer.html`, with `README.md`, `RESEARCH.md`, and `TODO.md` providing architecture and product framing.

## Quick Reference

Key ticket paths:

- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/index.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md`
- `ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/reference/01-investigation-diary.md`

Key evidence files:

- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/analysis.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.html`

## Step 1: Create The Ticket And Gather Architecture Evidence

I started by creating the ticket workspace and the two initial docs, then inspected the analysis and explorer files to understand what already existed and what the UX/writer brief needed to add. The core conclusion was immediate: the repo already contains a good story skeleton, but it is distributed between public docs, repo instructions, and a shallow live demo.

The analysis guide therefore needed to do synthesis work rather than propose a new algorithm. The main output had to be a bridge document: accurate enough for engineers, structured enough for designers and writers, and explicit enough that a later demo implementer would not have to reconstruct the system from scratch.

### Prompt Context

**User prompt (verbatim):**
"Create two tickets where we want to design interactive articles about the analysis.ts and measurement.ts algorithms.

Create the tickets and in each store a detailed analysis of the algorithms and pieces at play, so that a UI/UX designer and technical writer can then flesh it out to a detailed technical interactive blog post.

Create detailed analysis / design / implementation guide (for the demos) guides that are very detailed for the UX/writer team, explaining all the parts of the system needed to understand what it is, with prose paragraphs and bullet point sand pseudocode and diagrams and api references and file
  references.
  They should be very clear and detailed. Store them in the respective tickets and the nupload to remarkable."

**Assistant interpretation:** Create a dedicated docmgr ticket for the `analysis.ts` article, write a long-form UX/writer-facing design brief inside it, keep a detailed diary, then validate and publish the ticket bundle.

**Inferred user intent:** Build reusable, high-context article-planning assets so later UX/writer work can move quickly without repeating technical investigation.

**Commit (code):** N/A

### What I did

- Created the ticket: `PRETEXT-20260330--interactive-article-analysis-ts`.
- Added the design doc and diary documents via `docmgr doc add`.
- Inspected:
  - `src/analysis.ts`
  - `src/layout.ts`
  - `pages/demos/explorer.ts`
  - `pages/demos/explorer.html`
  - `README.md`
  - `RESEARCH.md`
  - `TODO.md`
- Identified the exact analysis phases and the points where the current explorer demo is informative but too shallow for article production.

Commands run:

```bash
docmgr ticket create-ticket --ticket PRETEXT-20260330--interactive-article-analysis-ts --title "Interactive article design for Pretext analysis.ts" --topics pretext,text-layout,browser-accuracy
docmgr doc add --ticket PRETEXT-20260330--interactive-article-analysis-ts --doc-type design-doc --title "Interactive article guide for analysis.ts algorithms"
docmgr doc add --ticket PRETEXT-20260330--interactive-article-analysis-ts --doc-type reference --title "Investigation diary"
rg -n "analysis\\.ts|measurement\\.ts|interactive|explorer|editorial|algorithm|measurement" README.md DEVELOPMENT.md RESEARCH.md TODO.md pages src
nl -ba src/analysis.ts | sed -n '1,220p'
nl -ba src/analysis.ts | sed -n '220,520p'
nl -ba src/analysis.ts | sed -n '520,1040p'
nl -ba src/layout.ts | sed -n '1,260p'
nl -ba pages/demos/explorer.ts | sed -n '150,250p'
nl -ba pages/demos/explorer.html | sed -n '430,560p'
```

### Why

- The ticket needed source-backed claims, not generic prose.
- The article brief needed to trace a line from repo architecture to article scenes.
- The UX/writer audience needed explicit guidance about what is foundational versus incidental.

### What worked

- `src/analysis.ts` is organized enough that the major algorithmic phases map cleanly onto article sections.
- The current explorer demo already provides useful visual primitives: segment chips, stats, and pipeline framing.
- `README.md` and `RESEARCH.md` clearly reinforce the "front-load complexity into prepare()" narrative.

### What didn't work

- The generated ticket docs were empty templates and had no useful structure.
- The earlier interactive blog-post stub from March 28 was mostly placeholder text, so it was not useful as a source document.

### What I learned

- The most important story in `analysis.ts` is not segmentation alone. It is the series of local semantic repairs layered on top of `Intl.Segmenter`.
- The best article shape is "raw text becomes engine concepts," not "here are many helper functions."
- The bridge to measurement is crucial. The analysis article is only complete when it prepares the reader for why those segments become measurement units.

### What was tricky to build

- The tricky part was deciding how much code-level detail to expose without overwhelming non-implementer readers. `analysis.ts` contains many small helpers, and listing all of them would bury the actual idea. The solution was to group them by rule family: whitespace, break kinds, script-specific merges, product-shaped runs, and chunk compilation.

### What warrants a second pair of eyes

- Whether the future article demo should import internal analysis helpers directly or build a parallel explanation model in `pages/demos/`.
- Whether the multilingual examples chosen for the article are the right ones for both clarity and sensitivity.

### What should be done in the future

- After the article team starts implementation, review the first visual pass against actual `prepareWithSegments()` output.
- Consider adding a presentation-layer helper that exposes intermediate analysis stages without freezing internal APIs.

### Code review instructions

- Start with `src/analysis.ts`, especially `buildMergedSegmentation()` and `analyzeText()`.
- Then review how `pages/demos/explorer.ts` currently renders analysis results.
- Confirm that the design doc's proposed scenes correspond to real current behavior.

### Technical details

Most relevant code anchors:

- `src/analysis.ts:321-385`
- `src/analysis.ts:783-944`
- `src/analysis.ts:946-1007`
- `pages/demos/explorer.ts:156-197`
- `pages/demos/explorer.html:498-559`

## Step 2: Validate The Ticket And Publish The Bundle

After the design doc and diary were written, I moved from content authoring into ticket hygiene and delivery. The goal of this step was to make the ticket self-contained and publishable: attach related files, run `docmgr doctor`, dry-run the reMarkable bundle, upload it, and verify the remote destination.

This step also surfaced one small tooling pitfall that is worth recording. `docmgr doc relate` rejected one early command with `Too many arguments` because the `--file-note` values were not quoted. Re-running the commands with each `path:note` pair quoted fixed the issue cleanly.

### Prompt Context

**User prompt (verbatim):** (same as Step 1)

**Assistant interpretation:** Finish the ticket professionally by validating metadata, recording the supporting file relationships, and publishing the resulting research bundle to reMarkable.

**Inferred user intent:** Ensure the ticket is not just written, but also organized, verifiable, and delivered where the UX or writer team can review it.

**Commit (code):** N/A

### What I did

- Related the design doc and diary to the key source files with `docmgr doc relate`.
- Updated the ticket changelog.
- Ran `docmgr doctor --ticket PRETEXT-20260330--interactive-article-analysis-ts --stale-after 30`.
- Checked `remarquee status` and `remarquee cloud account --non-interactive`.
- Ran a dry-run bundle upload.
- Uploaded the bundle to `/ai/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts`.
- Verified the remote listing.

Commands run:

```bash
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/analysis.ts:Primary algorithm source for normalization, segmentation, merge passes, and chunk compilation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/layout.ts:Shows how analysis feeds prepare() and prepared state assembly" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Existing interactive analysis demo seed and rendering patterns" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.html:Current article-like framing and analysis section structure" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/README.md:Public architecture framing for prepare() and layout()" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/RESEARCH.md:Historical rationale for analysis-stage design choices"
docmgr doc relate --doc /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/reference/01-investigation-diary.md --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/src/analysis.ts:Main evidence file inspected during the ticket investigation" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/explorer.ts:Demo implementation evidence used to shape the article brief" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/README.md:Public product framing referenced during the investigation"
docmgr changelog update --ticket PRETEXT-20260330--interactive-article-analysis-ts --entry "Added a detailed UX/writer implementation guide and investigation diary for an interactive article about src/analysis.ts, including algorithm walkthroughs, demo modules, pseudocode, and file-backed references." --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md:Primary deliverable for the ticket" --file-note "/home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/reference/01-investigation-diary.md:Chronological record of the investigation and authoring work"
docmgr doctor --ticket PRETEXT-20260330--interactive-article-analysis-ts --stale-after 30
remarquee status
remarquee cloud account --non-interactive
remarquee upload bundle --dry-run /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/reference/01-investigation-diary.md --name "PRETEXT-20260330 Analysis.ts Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts --toc-depth 2
remarquee upload bundle /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/index.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md /home/manuel/code/wesen/2026-03-30--pretext-wasm/ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/reference/01-investigation-diary.md --name "PRETEXT-20260330 Analysis.ts Interactive Article" --remote-dir /ai/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts --toc-depth 2
remarquee cloud ls /ai/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts --long --non-interactive
```

### Why

- The user asked for the materials to be stored in the ticket and uploaded to reMarkable.
- `docmgr doctor` gives a clean handoff signal.
- The related-file metadata makes the ticket actually navigable for a later contributor.

### What worked

- `docmgr doctor` passed cleanly.
- The dry-run bundle output matched the intended documents and remote path.
- The real upload succeeded, and the final remote listing showed the expected file.

### What didn't work

- An early unquoted `docmgr doc relate` invocation failed with:

```text
Too many arguments
Error: Too many arguments
```

- The real upload emitted a transient warning:

```text
WARNING: 2026/03/30 08:55:35 apictx.go:259: remote tree has changed, refresh the file tree
```

Neither issue blocked delivery.

### What I learned

- `docmgr doc relate` should always use quoted `--file-note "path:reason"` pairs, especially when the note text has spaces.
- The `remarquee` upload path is reliable even when the remote tree refresh warning appears mid-upload.

### What was tricky to build

- The main sharp edge here was not content quality but tooling discipline. The ticket had to be valid both as a docmgr artifact and as a reMarkable bundle, which meant being careful about frontmatter, related-file metadata, and bundle inputs in addition to the written content itself.

### What warrants a second pair of eyes

- Only the visual review of the reMarkable PDF itself. The markdown, metadata, validation, and upload all completed successfully.

### What should be done in the future

- If the article team adds more docs to this ticket, keep the bundle order intentional and consider whether the index should stay in the upload set.

### Code review instructions

- Review the design doc for completeness and the diary for reproducibility.
- Confirm that the remote file name matches the ticket and that the listing points at the correct folder.

### Technical details

Validation result:

```text
## Doctor Report (1 findings)

### PRETEXT-20260330--interactive-article-analysis-ts

- ✅ All checks passed
```

Remote verification:

```text
[f]	PRETEXT-20260330 Analysis.ts Interactive Article
```

## Step 3: Implement The Interactive Analysis-Explorer Demo Page

After the design doc and ticket were complete, the next step was to build the actual interactive demo page described in the brief. The goal was to create a self-contained article-style page that walks the reader through every stage of `analysis.ts` with live, editable demos.

### Prompt Context

**User prompt (verbatim):** "Work on docmgr ticket @ttmp/2026/03/30/PRETEXT-20260330--interactive-article-analysis-ts--interactive-article-design-for-pretext-analysis-ts/ and create an interactive analysis-explore demo page similar to @pages/demos/explorer.html but to make a dynamic document for the analysis pass, in depth."

**Assistant interpretation:** Build the interactive demo page from the design brief, following the existing explorer.html/ts patterns but focused entirely on the analysis pipeline.

**Inferred user intent:** Turn the design document into a working interactive article that a reader can use to understand how `analysis.ts` works.

**Commit:** `4cef397 :art: Add analysis-explorer interactive demo page`

### What I did

- Created `pages/demos/analysis-explorer.html` with full article structure, narrative prose, and CSS styling matching the existing explorer page visual language.
- Created `pages/demos/analysis-explorer.ts` with six interactive demo modules:
  1. **Normalization demo** — side-by-side raw vs normalized text with invisible character reveal toggle and normal/pre-wrap mode switch.
  2. **Pipeline stepper** — walks through three stages (Intl.Segmenter raw output → break-kind split → final merged result) with clickable stage buttons.
  3. **Break-kind classifier** — shows the eight break kinds with color-coded segment chips and per-kind counts.
  4. **Merge-pass gallery** — nine curated multilingual presets (URL/query, Arabic punctuation, CJK kinsoku, numeric/time, NBSP glue, soft hyphens, pre-wrap spaces, escaped quotes, mixed script) showing before/after merge comparison.
  5. **Analysis object inspector** — full parallel-array table (texts[], kinds[], starts[], isWordLike[]) plus chunk visualization.
  6. **Bridge to measurement** — segment width bars and live line-breaking with width slider, connecting analysis output to the layout result.
- Added the page to `pages/demos/index.html` as the first card in the grid.
- Built a presentation-layer `explainAnalysisStages()` helper that mirrors the analysis pipeline stages locally for visualization, using `Intl.Segmenter` and a local break-kind classifier, without importing private helpers from `analysis.ts`.
- Used the real `analyzeText()` export for the final stage and all demos that show the actual analysis result.

### Why

- The design doc specified these exact demo modules (A through D) plus narrative structure.
- The presentation-layer approach avoids coupling demo code to internal analysis.ts helpers, as the design doc recommended.
- The existing explorer.html patterns (segment chips, stats rows, slider controls, line rendering) were reused for visual consistency.

### What worked

- The `analyzeText()` and `normalizeWhitespaceNormal()` exports from `analysis.ts` provided everything needed for the final-result demos.
- The local `classifyBreakChar()` and `splitByBreakKind()` functions mirror the internal analysis.ts behavior accurately for the intermediate stage visualization.
- The gallery presets cover all five merge-pass families from the design doc: punctuation attachment, script-specific context, product-shaped runs, non-breaking glue, and whitespace modes.
- TypeScript check passed cleanly (only pre-existing warnings in unrelated files).
- The page loads and serves correctly from `bun start`.

### What didn't work

- Initial TypeScript had three errors: an unused `PreparedTextWithSegments` import, an unused `escapeForDisplay` function, and an `HTMLCollection` iteration that needed `Array.from()`. All were fixed before commit.

### What I learned

- The presentation-layer explainer approach works well: you can show meaningful intermediate stages without depending on private library internals.
- Nine gallery presets is a good number — each one justifies a different merge-pass family without being overwhelming.

### What was tricky to build

- Deciding how to show the "before merge" state without access to the internal intermediate representation. The solution was to show the break-kind split stage (after Intl.Segmenter + break-kind classification, before any merging) as the "before" view.
- Getting the invisible character reveal to work correctly with mixed content (combining marks, zero-width characters, etc.) while keeping the display readable.

### What warrants a second pair of eyes

- The gallery preset texts for Arabic and CJK — verify they are natural/sensible examples.
- Whether three pipeline stages (Intl.Segmenter → break-kind split → final) is enough, or whether showing individual merge passes would be more educational.

### What should be done in the future

- Consider adding animation/transition between pipeline stages to make the merge process more visible.
- Consider adding a "diff highlight" mode that marks which segments changed between stages.
- The bridge demo could show the prepare() timing split (analysis vs measurement) as the performance demo in the original explorer does.

### Code review instructions

- Start with `pages/demos/analysis-explorer.html` for the article structure and narrative.
- Then review `pages/demos/analysis-explorer.ts` for the demo implementations.
- Verify that the gallery presets produce sensible before/after comparisons.
- Check that the page card in `pages/demos/index.html` is positioned correctly.

### Technical details

Files created:
- `pages/demos/analysis-explorer.html` (808 lines, ~27KB)
- `pages/demos/analysis-explorer.ts` (725 lines, ~23KB)

Files modified:
- `pages/demos/index.html` — added analysis-explorer card as first grid item
- Ticket `tasks.md` — marked implementation tasks complete

## Usage Examples

Use this diary when:

- extending the analysis article brief,
- reconstructing the reasoning behind the demo modules,
- checking which repo files shaped the guide,
- or continuing the ticket after a break.

## Related

- `../design-doc/01-interactive-article-guide-for-analysis-ts-algorithms.md`
- `../index.md`
