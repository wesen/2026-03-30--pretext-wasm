---
Title: Interactive article design for AssemblyScript trace server
Ticket: PRETEXT-20260330--interactive-article-trace-server
Status: active
Topics:
    - pretext
    - text-layout
    - assemblyscript
    - wasm
DocType: index
Intent: long-term
Owners: []
RelatedFiles:
    - Path: package.json
      Note: |-
        Trace server command, package surface, and AssemblyScript toolchain dependency
        Primary packaging and entrypoint evidence for this ticket
    - Path: pages/demos/assemblyscript-trace.html
      Note: |-
        Public-facing demo experience and article seed
        Primary demo experience documented by this ticket
    - Path: scripts/assemblyscript-trace-server.mjs
      Note: |-
        Main subject of the ticket
        Primary server implementation documented by this ticket
    - Path: src/wasm-layout.ts
      Note: Broader wasm context referenced by the ticket
ExternalSources: []
Summary: Ticket workspace for documenting the new AssemblyScript trace server and turning it into a UX and writer-facing interactive-article brief.
LastUpdated: 2026-03-30T09:33:00-04:00
WhatFor: Track the research, article-planning guidance, and delivery work for explaining the trace server added in the latest commit.
WhenToUse: Use when continuing documentation or article-design work around the trace server, the AssemblyScript trace page, or the surrounding wasm explanation stack.
---


# Interactive article design for AssemblyScript trace server

## Overview

This ticket documents the trace server introduced in the latest commit and turns that work into a detailed brief for the UX and writing team. The central deliverable is a long-form guide that explains how the browser page, local Node server, AssemblyScript compiler, traced child Node/V8 process, and final assembly views fit together.

## Key Links

- Design doc:
  - `design-doc/01-interactive-article-guide-for-the-trace-server-and-trace-pipeline.md`
- Diary:
  - `reference/01-investigation-diary.md`
- Main implementation files:
  - `/home/manuel/code/wesen/2026-03-30--pretext-wasm/scripts/assemblyscript-trace-server.mjs`
  - `/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/assemblyscript-trace.html`

## Status

Current status: **active**

## Topics

- pretext
- text-layout
- assemblyscript
- wasm

## Tasks

See [tasks.md](./tasks.md) for the current task list.

## Changelog

See [changelog.md](./changelog.md) for recent changes and decisions.

## Structure

- design/ - Architecture and design documents
- reference/ - Investigation logs and quick-reference material
- playbooks/ - Command sequences and test procedures
- scripts/ - Temporary code and tooling
- various/ - Working notes and research
- archive/ - Deprecated or reference-only artifacts
