---
Title: Interactive article guide for the trace server and trace pipeline
Ticket: PRETEXT-20260330--interactive-article-trace-server
Status: active
Topics:
    - pretext
    - text-layout
    - assemblyscript
    - wasm
DocType: design-doc
Intent: long-term
Owners: []
RelatedFiles:
    - Path: assembly/pretext-layout.ts
      Note: |-
        Current AssemblyScript implementation that the trace page helps inspect conceptually
        Current AssemblyScript implementation that the trace tooling helps explain conceptually
    - Path: package.json
      Note: |-
        Script entrypoint, package export surface, and publish decision for the trace server
        Trace server command
    - Path: pages/demos/assemblyscript-trace.html
      Note: |-
        UX framing, staged visual narrative, and browser-side orchestration for the trace experience
        Current staged UX
    - Path: pages/demos/index.html
      Note: |-
        Public demo catalog placement and one-line positioning of the trace page
        Public demo catalog placement for the trace experience
    - Path: scripts/assemblyscript-trace-server.mjs
      Note: |-
        Main local HTTP server, AssemblyScript compiler bridge, V8 trace capture, and JSON response assembly
        Main local trace server
    - Path: scripts/build-demo-site.ts
      Note: Static-site inclusion and route rewriting for the trace page
    - Path: src/generated/pretext-layout.d.ts
      Note: |-
        Current generated WASM ABI that helps explain the broader AssemblyScript context
        Current generated wasm ABI referenced for broader AssemblyScript context
    - Path: src/wasm-layout.ts
      Note: |-
        Current browser-side wrapper around the AssemblyScript numeric layout module
        Current browser-side wasm wrapper referenced for the broader AssemblyScript story
ExternalSources: []
Summary: Detailed UX and writer-facing brief for an interactive article about the AssemblyScript trace server added in the last commit, including the source-to-WAT-to-wasm-to-V8-to-native-assembly pipeline and the demos needed to explain it clearly.
LastUpdated: 2026-03-30T09:33:00-04:00
WhatFor: Guide the UX and writing team in designing an interactive technical article and demo experience around the new AssemblyScript trace server and the stages it exposes.
WhenToUse: Use when planning article structure, visual explanations, or demo interactions that explain how local AssemblyScript source becomes WAT, wasm bytes, V8 compilation events, and native disassembly.
---



# Interactive article guide for the trace server and trace pipeline

## Executive Summary

The last commit adds a new teaching and inspection tool, not a new text-layout algorithm. Its core contribution is a local trace server that takes small AssemblyScript programs, compiles them in-process with `assemblyscript/asc`, extracts the emitted WAT and wasm binary, then launches a second Node process with V8 tracing flags so the user can inspect compile events and native disassembly for one selected exported function. The browser page in `pages/demos/assemblyscript-trace.html` is the presentation layer for that pipeline. The server in `scripts/assemblyscript-trace-server.mjs` is the execution engine.

For the UX and writer team, the most important framing is that this feature exposes the hidden middle of the AssemblyScript story. The existing Wasm Explorer already demonstrates parity and performance for Pretext's numeric line-count core. The new trace stack answers a different question: what exactly happens between "I wrote an exported AssemblyScript function" and "V8 is running native machine code for that wasm function"? The experience therefore has three visible stages:

1. author AssemblyScript source;
2. inspect compiler artifacts and engine compilation facts;
3. inspect native assembly for the selected wasm export.

The repo already encodes that narrative literally in the page copy and DOM structure. See `pages/demos/assemblyscript-trace.html:391-513`. What is missing is a writer and designer brief that explains the pipeline, the data contracts, the limits of the tool, and how to turn the current engineering demo into a strong interactive article. This document is that brief.

## Problem Statement

The Pretext repo now contains a narrow but useful AssemblyScript port of the arithmetic layout hot path. That code is real, but most readers cannot see how the AssemblyScript toolchain and runtime pipeline work. The current Wasm Explorer shows results and benchmarks, but it does not reveal the intermediate forms or the host/runtime steps that make the port real.

The new trace page partly fixes that by showing:

- AssemblyScript source,
- emitted WAT,
- a wasm byte dump,
- V8 compilation events,
- and native disassembly from Liftoff and sometimes TurboFan.

But right now that knowledge is trapped in implementation code. A UX designer or technical writer would have to reverse-engineer the server, the page, and the Node tracing flags to understand what story the experience is actually telling. The article team needs a clear guide that answers:

1. What the trace server does end to end.
2. Which parts happen in the browser versus the local server versus the child Node/V8 process.
3. What each stage means conceptually.
4. What is stable and educational versus what is machine-specific and incidental.
5. How to present the feature so it teaches the AssemblyScript pipeline rather than just dumping code blocks.

## Audience And Deliverables

Primary audience for the future article:

- frontend and platform engineers who want a concrete mental model for the AssemblyScript to wasm to native-code path,
- design engineers who need to explain runtime internals without turning the article into a compiler textbook,
- and technically curious readers who want to inspect how the current Pretext AssemblyScript slice maps to actual machine code.

Primary audience for this guide:

- UX designers shaping the interactive article and demos,
- technical writers structuring the prose and pedagogical sequence,
- and engineers implementing presentation-layer trace visualizations.

Expected deliverables from the article team:

1. One long-form interactive article about the trace server and the stages it exposes.
2. A small set of interactive scenes that make the pipeline legible:
   - source editor and export picker,
   - source to WAT to wasm stage explainer,
   - V8 compilation event stage explainer,
   - native disassembly comparison view.
3. Clear writing about what the tool can and cannot prove.
4. A visual explanation of which work happens in which process.

## Scope

In scope:

- the trace server in `scripts/assemblyscript-trace-server.mjs`,
- the trace page in `pages/demos/assemblyscript-trace.html`,
- route and packaging integration in `package.json`, `pages/demos/index.html`, and `scripts/build-demo-site.ts`,
- and enough AssemblyScript/WASM context from `src/wasm-layout.ts`, `src/generated/pretext-layout.d.ts`, and `assembly/pretext-layout.ts` to explain why this tool exists in the repo.

Out of scope:

- a full article about Pretext's text-analysis or measurement algorithms,
- a full article about the existing wasm layout parity benchmark page,
- a full machine-code primer,
- or a promise that the captured native assembly is portable across engines or CPUs.

## System Context

The repo now has two distinct AssemblyScript stories:

1. the product-facing wasm layout path, where JavaScript prepares numeric state and wasm counts lines;
2. the teaching and introspection path, where a local trace server shows how small AssemblyScript exports become wasm and then V8-generated machine code.

The second story was added in commit `4d77d5a277528b9f8ae31dff2023f1a37a56752b` with the message `:art: Add trace server`.

The trace stack sits beside the main Pretext demos, not inside the library runtime:

```text
browser page
  -> local trace server
  -> in-process AssemblyScript compiler
  -> wasm bytes + WAT
  -> child Node process with V8 trace flags
  -> parse trace output
  -> JSON response
  -> staged browser rendering
```

This separation matters. The article should emphasize that the trace server is a local tooling aid. It is not the production execution path for `@chenglou/pretext`. It exists to expose the compilation pipeline and to make the AssemblyScript work inspectable.

## Current-State Architecture

### Packaging And Entry Points

The last commit touches the packaging layer in `package.json:10-70`.

Important additions and their meaning:

- `exports["./wasm-layout"] = "./src/wasm-layout.ts"`
  - the package explicitly exposes the browser-side wasm wrapper;
- `files` now includes `scripts/assemblyscript-trace-server.mjs`
  - the trace server is intentionally shipped with the package rather than kept as a purely local scratch script;
- `scripts.trace:start = "node scripts/assemblyscript-trace-server.mjs"`
  - the server has an explicit user-facing start command;
- `devDependencies.assemblyscript`
  - the local compiler is now part of the repo's toolchain.

The demo catalog in `pages/demos/index.html:99-113` also promotes the new trace page as a first-class demo. That matters for article framing: the trace experience is now part of how the repo introduces its wasm work, not a hidden lab file.

The static-site builder in `scripts/build-demo-site.ts:6-42` includes `pages/demos/assemblyscript-trace.html` in both the Bun build entrypoints and the output route rewrite table. That means the page is intended to exist in the published demo site, even though the trace stage still depends on a local API server for actual tracing.

### Browser Page Versus Local Server

The article should define the two main components clearly.

#### Browser page

`pages/demos/assemblyscript-trace.html` owns:

- the visual shell and copy,
- the example presets,
- the editable source textarea,
- the export picker,
- API origin configuration,
- health check and trace buttons,
- rendering and highlighting of source, WAT, wasm bytes, trace text, and assembly,
- local browser persistence for source and API origin.

It does not compile AssemblyScript itself. It does not invoke V8 trace flags directly. It is a client for the local server.

#### Local trace server

`scripts/assemblyscript-trace-server.mjs` owns:

- HTTP routing,
- request-size limiting,
- in-memory AssemblyScript compilation,
- export and import extraction,
- wasm hex dump generation,
- child-process orchestration for Node/V8 tracing,
- trace parsing,
- JSON response assembly.

It does not know anything about the article layout or the visual presentation. It returns a structured payload that the page formats.

This process split is the first diagram the article should teach.

Suggested diagram:

```mermaid
flowchart LR
    A[Browser page<br/>assemblyscript-trace.html] -->|POST source + exportName| B[Trace server<br/>assemblyscript-trace-server.mjs]
    B --> C[AssemblyScript compiler<br/>asc.main()]
    C --> D[WAT + wasm buffer]
    D --> E[Child Node process<br/>with V8 trace flags]
    E --> F[Raw stdout/stderr trace]
    F --> G[Parsed JSON response]
    G --> A

    style A fill:#f6efe6,stroke:#955f3b
    style B fill:#eef4fb,stroke:#3d6d9a
    style E fill:#f9f1f4,stroke:#8d4662
```

### The Three Visible Pipeline Stages

The page already groups the experience into three stages in `pages/demos/assemblyscript-trace.html:474-507`. The article should adopt that exact framing because it is already visible in the product.

#### Stage 1: Source to wasm

Input:

- user-authored or preset AssemblyScript source,
- optional exported function selection.

Server work:

- compile source with `asc.main(...)`,
- emit `out.wat` and `out.wasm`,
- create a `WebAssembly.Module` from the buffer,
- derive imports and exports metadata.

Visible output:

- AssemblyScript source panel,
- WAT panel,
- compact wasm hex dump.

Educational point:

- AssemblyScript is not being "interpreted" by the page;
- it is compiled to actual WebAssembly text and bytes before V8 sees it.

#### Stage 2: Engine compilation trace

Input:

- wasm buffer from Stage 1,
- selected exported function with parameter metadata.

Server work:

- write temporary `module.wasm`,
- generate temporary `runner.mjs`,
- spawn a second Node process with wasm tracing flags,
- instantiate the module,
- call the selected export with sample arguments when possible,
- parse V8 compile events and wasm code sections.

Visible output:

- compile event lines,
- runtime metadata such as Node and V8 version,
- selected export signature,
- sample arguments and result,
- imports.

Educational point:

- wasm execution in V8 still has its own compilation pipeline;
- the wasm binary is not the final native code.

#### Stage 3: Native assembly

Input:

- code sections parsed from the V8 trace.

Server work:

- isolate sections for the selected export,
- separate Liftoff and TurboFan views,
- normalize instruction lines into raw, assembly-only, and bytes-plus-assembly forms.

Visible output:

- Liftoff disassembly,
- TurboFan disassembly when tier-up happens,
- optional raw backend trace in a details panel.

Educational point:

- the final native instructions are produced by the current local engine and CPU target;
- they are interesting and inspectable, but not canonical.

## Detailed Pipeline Walkthrough

### Step 0: Start Conditions And HTTP Surface

The server starts from `scripts/assemblyscript-trace-server.mjs:10-16` and `scripts/assemblyscript-trace-server.mjs:435-486`.

Important fixed values:

- default host: `127.0.0.1`
- default port: `3037`
- maximum request body: `64 * 1024`
- trace timeout: `8_000ms`
- default source: exported `add(a, b)`

The public routes are intentionally small:

- `GET /` or `/demos/assemblyscript-trace(.html)`
  - serves the HTML page directly;
- `GET /health`
  - reports runtime info and default source;
- `POST /api/assemblyscript-trace`
  - compiles and traces a source snippet.

The page uses this split directly in `pages/demos/assemblyscript-trace.html:764-826`.

Suggested article move:

- show the whole tool first as a three-route mini-system;
- this makes it feel approachable and concrete.

### Step 1: Accept Source And Enforce Input Limits

`parseRequestBody(req)` in `scripts/assemblyscript-trace-server.mjs:419-432` accumulates the request body as UTF-8 text and aborts if it exceeds `MAX_SOURCE_BYTES`.

This is worth mentioning in the article because it clarifies the intended scope:

- the tool is for small educational programs,
- not for compiling arbitrary large projects,
- and the server is deliberately defensive.

Pseudocode:

```text
body = ""
for chunk in request:
  body += chunk
  if utf8_size(body) > 64KB:
    reject and destroy request
```

### Step 2: Compile AssemblyScript In Memory

The most important server function is `compileAssemblyScript(source)` in `scripts/assemblyscript-trace-server.mjs:123-175`.

This function does several things that the article should make explicit:

- creates an in-memory virtual file map with `input.ts`,
- calls `asc.main(...)` directly rather than shelling out to the `asc` CLI,
- captures compiler stdout and stderr,
- writes `out.wat` and `out.wasm` into an in-memory `written` map,
- times the compile,
- turns the wasm buffer back into a `WebAssembly.Module`,
- extracts imports and exports metadata.

The compiler options are important because they shape the output:

- `--runtime stub`
  - keep the output minimal and focused on exported functions;
- `--optimizeLevel 3`
  - compile optimized wasm;
- `--shrinkLevel 1`
  - reduce size somewhat without turning the demo into a minification study;
- `--noAssert`
  - remove assertion overhead;
- `--noExportMemory`
  - avoid extra exported memory noise.

Suggested diagram:

```text
source string
  -> asc.main()
  -> stdout/stderr
  -> out.wat
  -> out.wasm
  -> WebAssembly.Module
  -> imports + exports metadata
```

The article should call out that this is a compile-time pipeline, not execution yet. No V8 disassembly has happened at this point.

### Step 3: Derive Export Metadata From WAT

`parseWatExports(wat)` in `scripts/assemblyscript-trace-server.mjs:59-109` is one of the more subtle pieces. The server does not rely only on `WebAssembly.Module.exports(module)`. It also walks the emitted WAT to recover:

- export names,
- wasm function indices,
- param lists,
- result lists,
- and whether a referenced function symbol was imported.

Why this matters:

- the page needs signatures for the export selector;
- the trace flags need a function index;
- V8 trace output identifies functions by numeric index;
- binary export metadata alone is not enough to reconstruct friendly signatures.

This is a strong article point because it shows that the trace experience is partly a parsing and reconciliation job.

Pseudocode:

```text
scan WAT line by line
  record each imported or defined func symbol with its functionIndex
  record params/results from (param ...) and (result ...)

scan WAT again
  for each (export "name" (func $symbol))
    join export name with recorded symbol info
```

### Step 4: Select One Export And Prepare A Runnable Sample

`buildTraceResponse(...)` in `scripts/assemblyscript-trace-server.mjs:367-417` narrows the compile result down to one target function.

Selection logic:

- keep only exported functions with a numeric `functionIndex`,
- prefer the requested export name,
- otherwise choose the first exported function,
- fail cleanly if no exported functions exist.

`buildSampleArguments(params)` in `scripts/assemblyscript-trace-server.mjs:177-195` then tries to synthesize a callable sample based on wasm scalar types:

- `i32` => `1`, `2`, ...
- `i64` => `1n`, `2n`, ...
- `f32`/`f64` => `1.25`, `2.25`, ...
- anything else => not directly invocable.

This deserves explicit copy in the article because the page's results can otherwise look magical. The tool is not solving general argument synthesis. It only supports simple scalar presets and otherwise reports that the sample call is not directly invocable.

### Step 5: Emit Temporary Files And Spawn A Traced Node Process

`traceWithV8(...)` in `scripts/assemblyscript-trace-server.mjs:285-365` is the runtime heart of the server.

High-level sequence:

1. create a temporary directory;
2. write `module.wasm`;
3. generate `runner.mjs`;
4. spawn `node` with wasm tracing flags;
5. collect stdout and stderr with a timeout;
6. parse the result;
7. clean up the temporary directory.

The generated runner is worth explaining because it defines what the trace actually means:

- reads `module.wasm`,
- `WebAssembly.compile(bytes)`,
- builds stub imports for any imported wasm functions,
- instantiates the module,
- finds the chosen export,
- calls it once,
- then calls it `6000` times more when sample args are valid,
- prints a JSON marker line containing exports, result, and call error.

This repeated call loop is what gives V8 a chance to tier up from Liftoff to TurboFan.

Suggested pseudocode:

```text
module = await WebAssembly.compile(bytes)
instance = await WebAssembly.instantiate(module, stubImports)
fn = instance.exports[selectedName]

if fn is callable with sample args:
  result = fn(sampleArgs)
  repeat 6000 times:
    result = fn(sampleArgs)

print "__TRACE_JSON__" + JSON.stringify(runtimeFacts)
```

### Step 6: Understand The V8 Flags

The article should include a compact explanation of the Node flags passed in `scripts/assemblyscript-trace-server.mjs:322-330`.

- `--no-wasm-lazy-compilation`
  - compile eagerly instead of waiting for first touch;
- `--print-wasm-code`
  - dump wasm-related code sections;
- `--print-wasm-code-function-index=<n>`
  - narrow the printed code to one function index;
- `--trace-wasm-compilation-times`
  - emit timing lines for wasm compilation events;
- `--wasm-sync-tier-up`
  - encourage synchronous tier-up behavior;
- `--wasm-tiering-budget=10`
  - reduce the budget so the example reaches optimized code quickly;
- `--no-wasm-dynamic-tiering`
  - make the experiment more deterministic.

This section should be careful not to overclaim. The article should say:

- these flags make the demo inspectable and faster to teach from;
- they do not represent the default production runtime configuration for all Node/V8 wasm execution.

### Step 7: Parse Raw Trace Into Structured Data

After the child process exits, the server turns a noisy mixed trace into a structured response.

Key parsing helpers:

- `parseCompileEvents(text)` in `scripts/assemblyscript-trace-server.mjs:197-215`
  - extracts compiler name, function index, compile time, byte sizes, and raw trace line;
- `parseWasmCodeSections(text)` in `scripts/assemblyscript-trace-server.mjs:217-246`
  - splits the trace into labeled code sections;
- `normalizeInstructions(lines)` in `scripts/assemblyscript-trace-server.mjs:248-261`
  - strips instruction rows down to clean byte and asm forms.

This is another subtle but important article point: the trace page is not just a thin shell over Node output. The server performs interpretation and reduction so the page can render something coherent.

Suggested pipeline snippet:

```text
stdout + stderr
  -> remove ANSI codes
  -> extract __TRACE_JSON__ marker
  -> parse compile event lines
  -> parse wasm code sections
  -> filter to selected function index
  -> split Liftoff vs TurboFan
```

### Step 8: Assemble The Response Contract

The final JSON response built by `buildTraceResponse(...)` contains several layers:

- engine info
  - Node version, V8 version, platform, architecture;
- compile phase info
  - `compileMs`, `stdout`, `stderr`;
- module metadata
  - exports, imports, selected export, `wat`, `wasmBytes`, `wasmHex`;
- trace payload
  - runtime facts, sample args, compile events, disassembly, raw trace, timeout and exit status.

This contract is the page's real API. A writer-friendly article should probably show it as a simplified schema.

Suggested JSON shape:

```json
{
  "ok": true,
  "engine": { "node": "...", "v8": "...", "platform": "...", "arch": "..." },
  "compileMs": 1.2,
  "exports": [/* derived signatures */],
  "imports": [/* wasm imports */],
  "selectedExport": { "name": "add", "functionIndex": 0, "params": ["i32", "i32"], "results": ["i32"] },
  "wat": "(module ...)",
  "wasmBytes": 92,
  "wasmHex": "0000 00 61 73 6d ...",
  "trace": {
    "runtime": { "exports": ["add"], "result": 3, "callError": null },
    "sampleArgs": { "invocable": true, "literals": ["1", "2"] },
    "compileEvents": [/* selected function only */],
    "disassembly": {
      "liftoff": { "compiler": "Liftoff", "asm": "...", "instructionCount": 12 },
      "turbofan": { "compiler": "TurboFan", "asm": "...", "instructionCount": 9 },
      "wrapper": "..."
    },
    "rawTrace": "..."
  }
}
```

## The Browser Experience And Its Narrative Structure

### Current UX Skeleton

The current page layout in `pages/demos/assemblyscript-trace.html:405-515` already has the right skeleton for an article:

- controls at the top,
- contextual sidebars explaining what the tool shows and its limits,
- an error panel,
- a staged pipeline panel,
- and a collapsible raw-trace appendix.

For the UX team, the key insight is that the page is already structured like a teaching document. It just needs stronger explanatory scaffolding and likely a few more "why this matters" annotations between the stages.

### Presets And Onboarding

The `EXAMPLES` object in `pages/demos/assemblyscript-trace.html:519-536` currently includes:

- `add`
- `clamp`
- `branchy`
- `loop`

These are good teaching presets because each adds one more structural concept:

- `add` shows the minimum path;
- `clamp` introduces branching;
- `branchy` introduces more condition-dependent control flow;
- `loop` introduces repeated operations and a more interesting body.

The article should preserve that progression and make it explicit. A good structure is:

1. start with `add` to explain the full end-to-end pipeline with the least distraction;
2. move to `clamp` to show why branching changes the WAT and assembly;
3. move to `loop` to explain why assembly shape and instruction count can change more substantially.

### Health Check And Locality

`checkHealth()` in `pages/demos/assemblyscript-trace.html:811-826` is not just a convenience button. It teaches the locality of the tool:

- the page can be static,
- but the trace stage needs a reachable local server,
- and the returned Node/V8 version materially affects results.

The article should make that a feature, not an apology. This is exactly why the tool is interesting: it reveals what the local engine is doing on this machine.

### Rendering And Reduction

The render path in `pages/demos/assemblyscript-trace.html:711-762` is also part of the algorithm story.

The page reduces the response into:

- environment and selection summary,
- compile timing,
- sample args,
- result or call error,
- imports,
- selected compile events,
- instruction counts and status pills,
- side-by-side Liftoff and TurboFan views.

This is a useful design lesson for the article team:

- do not dump raw trace first;
- first summarize the facts a reader needs to orient themselves;
- only then expose the full raw trace as a supporting artifact.

## How This Relates To The Current AssemblyScript Port

The trace server exists because the repo now has real AssemblyScript code worth explaining.

The current wasm wrapper in `src/wasm-layout.ts:1-220` uploads numeric prepared-state arrays into the generated wasm module, then exposes:

- `upload(...)`
- `countLines(...)`
- `layoutHeight(...)`
- `countLinesBatch(...)`
- `getPreparedStateCount()`

The generated ABI in `src/generated/pretext-layout.d.ts:1-58` confirms the actual exported surface.

The AssemblyScript implementation in `assembly/pretext-layout.ts` is still narrow: it mirrors the arithmetic line-count core, not the full text-analysis or measurement pipeline. That is why a trace tool focused on small exported functions makes sense. It helps readers inspect what the current AssemblyScript slice actually becomes at the wasm and native-code levels without pretending that the entire Pretext pipeline already lives there.

This is a useful article paragraph to include:

- the trace server is best understood as a microscope for the current AssemblyScript layer;
- the wasm layout demo is the product benchmark;
- the trace demo is the explanatory backend-lowering demo.

## Proposed Article Structure

### Article Arc

Recommended long-form sequence:

1. Start with the claim:
   - "This repo now lets you type AssemblyScript and inspect every visible compilation step down to native code."
2. Explain the two-process architecture:
   - browser page versus local trace server.
3. Walk a minimal `add(a, b)` example through the three stages.
4. Pause on the response contract and the role of export selection.
5. Show how branching or loops alter WAT and native output.
6. Explain the limits:
   - engine-specific output,
   - scalar-only sample argument synthesis,
   - local tooling focus.
7. Close by relating the tool back to Pretext's current wasm layout implementation.

### Demo Modules To Build

The article will be much stronger if it uses modular scenes rather than one uninterrupted giant screen.

Recommended modules:

1. **Process map**
   - a diagram or animated stepper showing browser page -> trace server -> compiler -> child Node -> response.
2. **Artifact stepper**
   - one example source with synchronized source, WAT, and wasm byte views.
3. **Export selector explainer**
   - show why the server needs a function index and signature, not just an export name.
4. **Tier-up explainer**
   - visualize first call, repeated calls, Liftoff, and optional TurboFan.
5. **Machine specificity warning**
   - an explicit card explaining why disassembly differs across Node, V8, CPU, and flags.
6. **Pretext context bridge**
   - connect the trace demo back to the actual `assembly/pretext-layout.ts` and `src/wasm-layout.ts` path.

## Diagrams And Visual Explanations

### Diagram 1: Full pipeline

```mermaid
flowchart TD
    S[AssemblyScript source] --> C[asc.main compile]
    C --> W1[WAT]
    C --> W2[wasm buffer]
    W2 --> M[WebAssembly.Module metadata]
    W2 --> N[Node child process with V8 flags]
    N --> T[compile events]
    N --> L[Liftoff code]
    N --> F[TurboFan code]
    T --> R[JSON response]
    L --> R
    F --> R
    W1 --> R
    M --> R
```

### Diagram 2: Function selection and trace

```text
WAT exports
  -> name + symbol + functionIndex + params/results
  -> choose one export
  -> pass functionIndex into V8 print flag
  -> pass export name into runner instance.exports[name]
```

### Diagram 3: Tier-up intuition

```text
instantiate wasm
  -> first call
  -> repeated sample calls
  -> baseline Liftoff appears quickly
  -> TurboFan may appear after tier-up
```

This last diagram is important because many readers will not know why there are two assembly columns.

## Implementation Guidance For The Demo Team

### Keep The API Surface Small

The current `/api/assemblyscript-trace` contract is already good for the demo page. Avoid adding server complexity just to support article polish unless the UI genuinely needs new structured fields.

Reasonable additions if needed:

- return a more explicitly structured `pipelineStages` object;
- include a warning array for non-invocable exports, missing TurboFan, or timeouts;
- expose the exact flags used as structured data rather than only implicitly in code.

Unnecessary additions:

- fully general source-file compilation,
- user-controlled arbitrary Node flags,
- remote multi-file project builds.

### Prefer Annotation Over More Raw Data

The strongest UX improvement is not "show more trace." It is:

- label what the reader is looking at,
- keep the views synchronized,
- provide callouts that explain why the next stage exists,
- and make machine-specific caveats visible near the assembly panels.

### Preserve The Local-Only Nature

Do not try to hide that the trace step is local and environment-specific. That is part of the feature's truth. The page notice in `pages/demos/assemblyscript-trace.html:399-403` is correct and should remain visible in some form.

## Alternatives Considered

### Alternative 1: Frame this as a generic compiler article

Rejected because the value here is repo-specific. The page exists to explain this repo's current AssemblyScript work and its local inspection tooling, not to teach compiler theory in the abstract.

### Alternative 2: Focus only on the native assembly panels

Rejected because the tool's pedagogical strength is the full chain. Skipping WAT, wasm bytes, or compile events would make the assembly feel disconnected and decorative.

### Alternative 3: Explain only the browser page and not the local server

Rejected because the local server is where the interesting algorithmic work actually happens. Without it, the article cannot answer how the trace is produced or what the different steps mean.

## Implementation Plan

1. Treat `add(a, b)` as the canonical narrative example.
2. Build or refine the article around four reusable scenes:
   - process map,
   - source-to-wasm artifact view,
   - compile-event and export-selection explainer,
   - dual assembly comparison.
3. Add short annotations in the page or article draft explaining:
   - why the selected export needs a function index,
   - why repeated calls are used,
   - why TurboFan may be absent.
4. Add one bridge section tying the trace tool back to `assembly/pretext-layout.ts` and `src/wasm-layout.ts`.
5. If the article implementation needs more structured payloads, extend the server conservatively rather than scraping more from raw trace text in the browser.

## Open Questions

- Should the article include a simplified annotated excerpt of the generated `runner.mjs`, or keep that in prose only?
- Should the page expose the exact Node/V8 flags in a visible advanced panel?
- Should the next iteration add a dedicated "why TurboFan is missing" hint when only Liftoff appears?
- Should a later follow-up let the page inspect one real function from `assembly/pretext-layout.ts`, or is that better left to a second, more advanced article?

## References

Primary code references:

- `package.json:10-70`
- `scripts/assemblyscript-trace-server.mjs:1-486`
- `pages/demos/assemblyscript-trace.html:391-859`
- `pages/demos/index.html:99-113`
- `scripts/build-demo-site.ts:6-42`
- `src/generated/pretext-layout.d.ts:1-58`
- `src/wasm-layout.ts:1-220`
- `assembly/pretext-layout.ts`
