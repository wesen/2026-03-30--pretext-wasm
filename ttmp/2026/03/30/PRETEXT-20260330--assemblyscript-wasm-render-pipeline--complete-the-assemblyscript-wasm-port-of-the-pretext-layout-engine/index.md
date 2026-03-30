---
Title: Complete the AssemblyScript/WASM port of the Pretext layout engine
Ticket: PRETEXT-20260330--assemblyscript-wasm-render-pipeline
Status: active
Topics:
    - pretext
    - wasm
    - assemblyscript
    - text-layout
DocType: index
Intent: long-term
Owners: []
RelatedFiles: []
ExternalSources: []
Summary: Research ticket covering the current AssemblyScript/WASM port, the full JavaScript pipeline it depends on, and a phased design for a browser-plus-WASI portable render architecture.
LastUpdated: 2026-03-30T08:05:33.960276602-04:00
WhatFor: Track the work required to turn the current partial WASM line-count port into a maintainable and portable render pipeline.
WhenToUse: Use when orienting on this ticket, finding the main deliverables, or continuing the AssemblyScript/WASM port.
---

# Complete the AssemblyScript/WASM port of the Pretext layout engine

## Overview

This ticket documents the current state of Pretext's AssemblyScript/WASM work and lays out the recommended path to a portable render pipeline. The key conclusion is that the existing AssemblyScript module already ports the arithmetic line-count core, but the broader raw-text pipeline still depends on JavaScript analysis, browser measurement, and rich-path materialization.

## Key Links

- **Related Files**: See frontmatter RelatedFiles field
- **External Sources**: See frontmatter ExternalSources field
- **Primary design doc**: `design-doc/01-assemblyscript-and-wasm-render-pipeline-analysis-and-implementation-guide.md`
- **Diary**: `reference/01-investigation-diary.md`

## Status

Current status: **active**

Current ticket outcome:

- the current WASM port has been mapped precisely,
- the missing layers for a browser-plus-WASI pipeline have been identified,
- a phased implementation plan has been written for a new engineer,
- validation and delivery steps are tracked in the diary.

## Topics

- pretext
- wasm
- assemblyscript
- text-layout

## Tasks

See [tasks.md](./tasks.md) for the current task list.

## Changelog

See [changelog.md](./changelog.md) for recent changes and decisions.

## Structure

- design/ - Architecture and design documents
- reference/ - Prompt packs, API contracts, context summaries
- playbooks/ - Command sequences and test procedures
- scripts/ - Temporary code and tooling
- various/ - Working notes and research
- archive/ - Deprecated or reference-only artifacts
