---
Title: Interactive article design for Pretext arithmetic layout
Ticket: PRETEXT-20260330--interactive-article-arithmetic-layout
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: index
Intent: long-term
Owners: []
RelatedFiles:
    - Path: pages/demos/explorer.ts
      Note: Current demo seed for the future interactive article
    - Path: src/layout.ts
      Note: Primary public-layout implementation discussed by this ticket
    - Path: src/line-break.ts
      Note: Primary arithmetic line-breaking implementation discussed by this ticket
ExternalSources: []
Summary: Ticket workspace for a UX or writer-facing interactive article brief about Pretext's arithmetic layout engine.
LastUpdated: 2026-03-30T09:01:00-04:00
WhatFor: Track research, design guidance, validation, and delivery for the arithmetic-layout interactive article.
WhenToUse: Use when working on the article, demo implementation, or supporting documentation for Pretext's resize-hot-path layout engine.
---


# Interactive article design for Pretext arithmetic layout

## Overview

This ticket packages the research and design guidance needed to turn Pretext's arithmetic layout engine into a high-quality interactive technical article. The main deliverable is the design doc in `design-doc/01-interactive-article-guide-for-arithmetic-layout-algorithms.md`, supported by a chronological investigation diary in `reference/01-investigation-diary.md`.

## Key Links

- **Related Files**: See frontmatter RelatedFiles field
- **External Sources**: See frontmatter ExternalSources field

## Status

Current status: **active**

Current focus:

- capture the current arithmetic layout algorithm accurately,
- translate it into article scenes and demo modules,
- validate the ticket with `docmgr doctor`,
- and publish the final bundle to reMarkable.

## Topics

- pretext
- text-layout
- browser-accuracy

## Tasks

See [tasks.md](./tasks.md) for the current task list.

## Changelog

See [changelog.md](./changelog.md) for recent changes and decisions.

## Structure

- design-doc/ - Primary UX or writer implementation guide
- reference/ - Prompt packs, API contracts, context summaries
- playbooks/ - Command sequences and test procedures
- scripts/ - Temporary code and tooling
- various/ - Working notes and research
- archive/ - Deprecated or reference-only artifacts
