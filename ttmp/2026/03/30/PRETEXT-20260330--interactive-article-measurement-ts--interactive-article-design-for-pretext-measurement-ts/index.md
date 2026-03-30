---
Title: Interactive article design for Pretext measurement.ts
Ticket: PRETEXT-20260330--interactive-article-measurement-ts
Status: active
Topics:
    - pretext
    - text-layout
    - browser-accuracy
DocType: index
Intent: long-term
Owners: []
RelatedFiles:
    - Path: README.md
      Note: Public architecture framing referenced by the article brief
    - Path: pages/demos/explorer.ts
      Note: Current demo seed for the future interactive article
    - Path: src/measurement.ts
      Note: Primary implementation discussed by this ticket
ExternalSources: []
Summary: Ticket workspace for a UX/writer-facing interactive article brief about how src/measurement.ts builds Pretext's cached browser-grounded width facts.
LastUpdated: 2026-03-30T08:38:30.635505953-04:00
WhatFor: Track research, design guidance, validation, and delivery for the measurement.ts interactive article.
WhenToUse: Use when working on the article, demo implementation, or supporting documentation for Pretext's measurement pipeline.
---


# Interactive article design for Pretext measurement.ts

## Overview

This ticket packages the research and design guidance needed to turn `src/measurement.ts` into a high-quality interactive technical article. The main deliverable is the design doc in `design-doc/01-interactive-article-guide-for-measurement-ts-algorithms.md`, supported by a chronological investigation diary in `reference/01-investigation-diary.md`.

## Key Links

- **Related Files**: See frontmatter RelatedFiles field
- **External Sources**: See frontmatter ExternalSources field

## Status

Current status: **active**

Current focus:

- capture the current measurement algorithm accurately,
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

- design-doc/ - Primary UX/writer implementation guide
- reference/ - Prompt packs, API contracts, context summaries
- playbooks/ - Command sequences and test procedures
- scripts/ - Temporary code and tooling
- various/ - Working notes and research
- archive/ - Deprecated or reference-only artifacts
