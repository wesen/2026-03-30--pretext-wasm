---
Title: Package and deploy the AssemblyScript trace server to Hetzner K3s
Ticket: PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s
Status: active
Topics:
    - pretext
    - assemblyscript
    - wasm
DocType: index
Intent: long-term
Owners: []
RelatedFiles:
    - Path: scripts/assemblyscript-trace-server.mjs
      Note: Primary app-side runtime subject of the ticket
    - Path: /home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md
      Note: Canonical cluster-side deployment model used by this ticket
    - Path: /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml
      Note: Existing Pretext cluster deployment precedent used as a baseline
ExternalSources: []
Summary: Ticket workspace for planning how to package and deploy the AssemblyScript trace server onto the Hetzner K3s cluster, including ingress auth recommendations.
LastUpdated: 2026-03-30T10:02:00-04:00
WhatFor: Track the deployment analysis, auth recommendation, and implementation planning for running the trace server on the existing K3s cluster.
WhenToUse: Use when continuing app-side packaging work, cluster-side GitOps work, or auth design for the trace server deployment.
---

# Package and deploy the AssemblyScript trace server to Hetzner K3s

## Overview

This ticket captures how the trace server should move from a local developer tool to a cluster-hosted service on the Hetzner K3s platform. The central questions are:

- how to package the trace server cleanly in the Pretext repo,
- how to fit the deployment into the Hetzner repo's existing GHCR -> GitOps -> Argo model,
- and how to put a simple but sane auth layer in front of a service that compiles and traces user-submitted code.

## Key Links

- Design doc:
  - `design-doc/01-trace-server-packaging-and-hetzner-k3s-deployment-plan.md`
- Diary:
  - `reference/01-investigation-diary.md`

## Status

Current status: **active**

## Topics

- pretext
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
