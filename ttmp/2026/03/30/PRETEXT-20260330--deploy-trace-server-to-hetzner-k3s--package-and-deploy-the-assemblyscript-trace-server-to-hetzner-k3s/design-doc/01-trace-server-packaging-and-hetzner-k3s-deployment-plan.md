---
Title: Trace server packaging and Hetzner K3s deployment plan
Ticket: PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s
Status: active
Topics:
    - pretext
    - assemblyscript
    - wasm
DocType: design-doc
Intent: long-term
Owners: []
RelatedFiles:
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/README.md
      Note: Cluster operating model and current public app inventory
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md
      Note: Preferred path for public-source public-image apps on the cluster
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md
      Note: Canonical app-repo to GHCR to GitOps to Argo deployment model
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/gitops/applications/pretext.yaml
      Note: Existing Argo CD application precedent for Pretext
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml
      Note: Existing Pretext deployment precedent in the cluster repo
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/gitops/kustomize/pretext/ingress.yaml
      Note: Existing Pretext ingress and TLS precedent in the cluster repo
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/ttmp/2026/03/28/HK3S-0012--deploy-pretext-explorer-as-standalone-k3s-app/design-doc/01-pretext-explorer-deployment-design-and-implementation-plan.md
      Note: Closest deployment precedent for a Pretext-hosted public app
    - Path: Dockerfile.explorer
      Note: Existing container-packaging precedent in the Pretext repo
    - Path: package.json
      Note: Current runtime entrypoint and dependency shape for the trace server
    - Path: pages/demos/assemblyscript-trace.html
      Note: Browser page served by the trace server and the public-facing UX that will be exposed through ingress
    - Path: scripts/assemblyscript-trace-server.mjs
      Note: |-
        Actual server behavior, request lifecycle, and runtime requirements that drive the deployment design
        Actual server behavior
ExternalSources: []
Summary: Packaging and deployment plan for running the AssemblyScript trace server on the Hetzner K3s cluster, including a concrete recommendation for ingress auth and a breakdown of the server's local runtime computations.
LastUpdated: 2026-03-30T10:02:00-04:00
WhatFor: Decide how to package the trace server, deploy it through the existing Hetzner K3s GitOps model, and choose an auth layer that fits the cluster and the desired "share with friends" use case.
WhenToUse: Use when preparing source-side packaging work in the Pretext repo, adding GitOps manifests in the Hetzner K3s repo, or deciding between Traefik basic auth and Keycloak-based identity for the trace server.
---



# Trace server packaging and Hetzner K3s deployment plan

## Executive Summary

The AssemblyScript trace server can be deployed to the Hetzner K3s cluster, but it should not be treated like the existing static `pretext` explorer deployment. The trace server is a live Node service that compiles user-supplied AssemblyScript, writes temporary files, spawns a child Node/V8 trace process, and returns engine-specific compile and disassembly output. That runtime shape makes it closer to a small remote build-and-inspection service than to a static article page.

The good news is that the cluster already has the right deployment model for it. The Hetzner K3s repo uses a clear `source repo -> GHCR -> GitOps repo -> Argo CD -> cluster` path for public apps and already has a `pretext` application deployed through Traefik ingress and cert-manager (`/home/manuel/code/wesen/2026-03-27--hetzner-k3s/README.md`, `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md`, `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md`).

The recommended deployment path is:

1. add a dedicated trace-server container image in the Pretext repo;
2. publish that image to public GHCR through GitHub Actions;
3. add a separate `pretext-trace` Argo/Kustomize package in the Hetzner K3s repo;
4. expose it on a dedicated hostname rather than under the existing static `pretext` host;
5. put simple shared-password protection in front of it using Traefik basic auth backed by a Vault-synced secret.

That auth recommendation is deliberate. Keycloak is available on the cluster, but for "I want to share this with a few friends" it is heavier than necessary. A Traefik `basicAuth` middleware with a bcrypt htpasswd secret gives the simplest honest security boundary for a remote compilation service. If the app later needs real user identities, revocation, or per-user auditability, then the upgrade path is an oauth2-proxy or forward-auth layer backed by Keycloak.

## Problem Statement

The current trace server is designed for local developer use. It binds to `127.0.0.1:3037`, serves the trace page directly, and accepts arbitrary small source snippets over `POST /api/assemblyscript-trace`. On each trace request it performs several non-trivial local computations:

- request-body parsing with a 64 KiB cap,
- in-process AssemblyScript compilation,
- WAT export/signature parsing,
- wasm module introspection,
- temporary-file creation,
- child Node/V8 process spawning with wasm trace flags,
- and disassembly/compile-event parsing (`scripts/assemblyscript-trace-server.mjs:13-16`, `scripts/assemblyscript-trace-server.mjs:59-109`, `scripts/assemblyscript-trace-server.mjs:123-175`, `scripts/assemblyscript-trace-server.mjs:197-261`, `scripts/assemblyscript-trace-server.mjs:263-365`, `scripts/assemblyscript-trace-server.mjs:367-417`).

That means a public or semi-public deployment must solve more than "how do we serve a page":

1. how to package a runtime dependency on `assemblyscript/asc`,
2. how to deploy a Node service rather than a static bundle,
3. how to constrain and expose a CPU-bursty remote tracing workload,
4. how to protect a remote compilation endpoint from casual anonymous access,
5. and how to do this in the existing Hetzner K3s GitOps conventions rather than inventing a one-off path.

## Current State

### Current app-side packaging reality

The current Pretext repo already has one container precedent: [Dockerfile.explorer](/home/manuel/code/wesen/2026-03-30--pretext-wasm/Dockerfile.explorer). That image is a static Nginx deployment for the standalone explorer site. It is intentionally simple and does not help much with the trace server beyond showing that the repo already accepts app-specific packaging files.

The trace server itself currently has:

- runtime entrypoint `trace:start` in [package.json:62](/home/manuel/code/wesen/2026-03-30--pretext-wasm/package.json#L62),
- server implementation in [scripts/assemblyscript-trace-server.mjs](/home/manuel/code/wesen/2026-03-30--pretext-wasm/scripts/assemblyscript-trace-server.mjs),
- browser page in [pages/demos/assemblyscript-trace.html](/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/assemblyscript-trace.html).

One subtle packaging issue matters immediately: `assemblyscript` is currently in `devDependencies` in [package.json:64-69](/home/manuel/code/wesen/2026-03-30--pretext-wasm/package.json#L64). The trace server imports `assemblyscript/asc` at runtime in [scripts/assemblyscript-trace-server.mjs:8](/home/manuel/code/wesen/2026-03-30--pretext-wasm/scripts/assemblyscript-trace-server.mjs#L8). So a production container build cannot simply do a production-only install unless we move `assemblyscript` to `dependencies` or otherwise arrange for it to be present in the final image.

### Current cluster-side deployment reality

The Hetzner K3s repo already has a live `pretext` app:

- Argo application in `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/applications/pretext.yaml`
- namespace, deployment, service, ingress in `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext/`

That deployment was documented in `HK3S-0012` as a static app with local-image-import bootstrap. It is a useful precedent for naming and cluster topology, but not the right runtime model for the trace server because:

- it is Nginx-only,
- it uses `imagePullPolicy: Never`,
- and it has no app-side auth or runtime secret shape.

The cluster docs also show the long-term preferred path for public repos is GHCR plus GitOps, not node-local image import:

- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md`

## What The Trace Server Actually Computes

This section matters because deployment shape should reflect runtime behavior.

### Per-request local computations

On every trace request, the server performs the following local work.

#### 1. Request parsing and input limiting

- Reads the full request body as UTF-8.
- Rejects sources larger than `64 * 1024` bytes.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:419-432`

#### 2. In-process AssemblyScript compile

- Creates an in-memory virtual file map with `input.ts`.
- Calls `asc.main(...)`.
- Captures compiler stdout and stderr.
- Emits `out.wat` and `out.wasm`.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:123-175`

#### 3. WAT and wasm introspection

- Parses WAT to recover function symbols, params, results, and function indices.
- Constructs a `WebAssembly.Module` from the wasm buffer.
- Extracts binary imports and exports.
- Produces a compact wasm hex dump.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:59-121`
- `scripts/assemblyscript-trace-server.mjs:160-174`

#### 4. Sample invocation planning

- Synthesizes simple scalar arguments for exported functions when possible.
- Determines whether the export is directly invocable.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:177-195`

#### 5. Temporary-file creation

- Creates a temp directory under `/tmp`.
- Writes `module.wasm`.
- Writes a generated `runner.mjs`.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:285-321`

#### 6. Child process execution with V8 trace flags

- Spawns a fresh Node process.
- Passes wasm tracing and tiering flags.
- Compiles and instantiates the wasm.
- Calls the selected export once and then up to 6000 more times to encourage tier-up.
- Captures stdout and stderr with a timeout.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:263-365`

#### 7. Trace parsing and reduction

- Strips ANSI sequences.
- Extracts the embedded runtime JSON marker.
- Parses compile-event lines.
- Parses wasm code sections.
- Separates Liftoff and TurboFan disassembly.
- Builds the final JSON payload for the browser.

Relevant code:

- `scripts/assemblyscript-trace-server.mjs:197-261`
- `scripts/assemblyscript-trace-server.mjs:333-360`
- `scripts/assemblyscript-trace-server.mjs:367-417`

### Why that matters operationally

This is not a low-risk static site. It means the deployment should assume:

- bursty CPU usage,
- writable temporary storage,
- one extra child process per trace request,
- machine-specific output,
- and a real need for access control.

The service does not execute arbitrary shell commands from user input, but it does compile untrusted source into wasm and run that wasm inside a child Node process. That is enough to justify treating the app as semi-sensitive infrastructure.

## Proposed Solution

### High-level deployment shape

Use two repositories with one clear deployment chain:

```text
pretext repo
  -> build trace-server image
  -> publish ghcr.io/wesen/pretext-trace-server:sha-<commit>
  -> open GitOps PR
hetzner-k3s repo
  -> add/update pretext-trace manifests
  -> Argo CD sync
cluster
  -> Traefik ingress + TLS + basic auth
  -> Node trace-server pod
```

### Hostname and app boundary

Deploy the trace server as a separate app from the existing static `pretext` explorer deployment.

Recommended hostname:

- `pretext-trace.yolo.scapegoat.dev`

Reason:

- different runtime profile,
- different auth needs,
- easier rollback and troubleshooting,
- avoids mixing a risky Node service into the existing static host.

### Packaging recommendation in the Pretext repo

Add a dedicated runtime image rather than trying to reuse `Dockerfile.explorer`.

Recommended source-side artifacts:

- `Dockerfile.trace-server`
- optional `scripts/smoke-trace-server.mjs` or shell smoke script
- GitHub Actions workflow to build and publish the image
- optional `deploy/gitops-targets.json` and GitOps PR helper if you want to fully align with the Hetzner repo conventions

Recommended packaging model:

1. use a Node base image for the final runtime, not Nginx;
2. install runtime deps with `assemblyscript` available;
3. copy only:
   - `package.json`
   - lockfile
   - `scripts/assemblyscript-trace-server.mjs`
   - `pages/demos/assemblyscript-trace.html`
4. run the server on `0.0.0.0:3037`.

Important app-side change:

- move `assemblyscript` from `devDependencies` to `dependencies`, or the runtime image will be fragile or misleading.

Suggested final-image logic:

```dockerfile
FROM node:22-bookworm-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY scripts/assemblyscript-trace-server.mjs ./scripts/assemblyscript-trace-server.mjs
COPY pages/demos/assemblyscript-trace.html ./pages/demos/assemblyscript-trace.html

ENV HOST=0.0.0.0
ENV PORT=3037
EXPOSE 3037

CMD ["node", "scripts/assemblyscript-trace-server.mjs"]
```

### GitOps recommendation in the Hetzner repo

Add a new app package rather than trying to fold the service into the existing `pretext` manifests.

Recommended cluster-side artifacts:

- `gitops/applications/pretext-trace.yaml`
- `gitops/kustomize/pretext-trace/namespace.yaml`
- `gitops/kustomize/pretext-trace/deployment.yaml`
- `gitops/kustomize/pretext-trace/service.yaml`
- `gitops/kustomize/pretext-trace/ingress.yaml`
- `gitops/kustomize/pretext-trace/kustomization.yaml`
- one or more auth resources:
  - `middleware-basicauth.yaml`
  - `vault-auth.yaml`
  - `vault-static-secret.yaml`
  - maybe a service account if using VSO

### Resource and runtime recommendation

Start conservative but not tiny. This app does real work.

Suggested first deployment shape:

- replicas: `1`
- requests:
  - cpu: `250m`
  - memory: `256Mi`
- limits:
  - cpu: `2`
  - memory: `1Gi`
- `emptyDir` mounted for `/tmp`
- readiness probe:
  - `GET /health`
- liveness probe:
  - `GET /health`
- `terminationGracePeriodSeconds: 30`

Reasoning:

- single replica keeps the output more predictable and operationally simpler,
- the runtime is CPU-spiky rather than memory-heavy,
- and the service already exposes a useful health endpoint.

## Auth Options

This is the decision point the user explicitly called out.

### Option 1: No auth

Pros:

- simplest possible routing
- no extra moving parts

Cons:

- exposes a remote code-compilation and tracing endpoint to anyone
- bad fit for a service that spawns child processes and generates engine-specific output

Recommendation:

- reject

### Option 2: Traefik basic auth in front of the ingress

Pros:

- simple
- no app changes required
- easy to explain to guests
- works well for "share with a few friends"
- can be implemented entirely at ingress level

Cons:

- shared password, not real identity
- awkward password rotation if managed manually
- no per-user revoke or audit model

Implementation shape:

- create a Traefik `Middleware` with `basicAuth`
- back it with a Kubernetes Secret containing bcrypt htpasswd lines
- attach it to the ingress via Traefik annotations or middleware refs

Best-practice cluster fit:

- store the htpasswd hash in Vault
- sync it into the app namespace with VSO
- let Traefik read the synced Secret

Recommendation:

- best first deployment path

### Option 3: Keycloak-backed auth

There are two realistic ways this could go:

- app-level OIDC integration
- ingress-level or sidecar-level auth proxy such as oauth2-proxy with Keycloak

Pros:

- real user identities
- per-user control
- better revocation story
- future-friendly if the tool becomes a multi-user service

Cons:

- much more work
- more moving parts than the app itself
- overkill for "I want a shared password to show friends"

Recommendation:

- reserve for second phase if the app becomes something more than a shared lab tool

### Option 4: Tailnet-only or operator-only access

Pros:

- strongest reduction in exposure
- very little app-specific auth work

Cons:

- does not satisfy "share it with my friends"

Recommendation:

- useful for admin/debug access, not as the primary product-facing access model

## Recommended Auth Decision

Use **Traefik basic auth backed by a Vault-synced secret** for the initial cluster deployment.

This is the best tradeoff because:

- it keeps auth outside the app,
- it matches the cluster's existing Vault/VSO secret management style,
- it is genuinely simple enough for a small friend-sharing use case,
- and it avoids dragging oauth2-proxy and Keycloak integration into a service that does not yet need real identities.

If the tool later needs individual users or broader access, upgrade to a Keycloak-backed auth proxy without changing the app's core packaging.

## Design Decisions

### Separate app from the static `pretext` explorer

Reason:

- different runtime risk
- different auth requirements
- easier to reason about in Argo and Kubernetes

### Prefer GHCR over node-local import for the trace server

Reason:

- the cluster docs already define GHCR as the preferred public-app path
- the trace server is more likely than the static explorer to iterate
- a remote Node service benefits more from a normal release/deploy loop than from one-off local imports

### Keep auth at ingress layer first

Reason:

- no app code changes
- simplest migration path
- clean separation of concerns

### Store basic-auth secret in Vault rather than Git

Reason:

- matches existing cluster secret-management discipline
- avoids committing shared password material
- lets the cluster follow the same VSO secret-sync model used elsewhere

## Alternatives Considered

### Reuse the existing `pretext` static deployment and route `/demos/assemblyscript-trace`

Rejected because:

- existing `pretext` app is static Nginx
- trace server needs a live Node backend
- path-based split would complicate routing and auth

### Keep the current local-only model and expose it over SSH or port forwarding

Rejected because:

- does not satisfy the desired "share with friends" use case
- not a durable deployment story

### Use Keycloak immediately

Deferred because:

- too much complexity for the current need
- the app itself has no notion of users or sessions

## Implementation Plan

### Source repo steps

1. Add `Dockerfile.trace-server`.
2. Move `assemblyscript` to runtime dependencies or otherwise guarantee it is present in the final image.
3. Add a small smoke command:
   - start container
   - `curl /health`
   - optional one sample trace request
4. Add GitHub Actions workflow to publish immutable GHCR tags.
5. Optionally add GitOps target metadata and PR automation in the source repo.

### Cluster repo steps

1. Add `gitops/applications/pretext-trace.yaml`.
2. Add `gitops/kustomize/pretext-trace/` package.
3. Add Traefik basic-auth middleware resource.
4. Add Vault/VSO objects for the basic-auth secret.
5. Add ingress for `pretext-trace.yolo.scapegoat.dev`.
6. Bootstrap the new Argo `Application` once with `kubectl apply`.
7. Validate:
   - Argo sync
   - pod health
   - TLS issuance
   - 401 on unauthenticated requests
   - successful authenticated access
   - successful trace request

### Suggested validation sequence

```bash
kubectl -n argocd get applications
kubectl -n pretext-trace get pods,svc,ingress
kubectl -n pretext-trace logs deploy/pretext-trace --tail=100
curl -I https://pretext-trace.yolo.scapegoat.dev
curl -u user:password https://pretext-trace.yolo.scapegoat.dev/health
curl -u user:password -H 'content-type: application/json' \
  -d '{"source":"export function add(a: i32, b: i32): i32 { return a + b }"}' \
  https://pretext-trace.yolo.scapegoat.dev/api/assemblyscript-trace
```

## Open Questions

- Should the app live in namespace `pretext` or a dedicated `pretext-trace` namespace?
- Is the current cluster Traefik install using `Middleware` CRDs under `traefik.io` or `traefik.containo.us` naming for the API version we should target?
- Do you want the image and deployment to stay public-but-password-protected, or eventually move to private GHCR plus authenticated ingress?
- Should the page label be generalized from `x86-64` if the cluster ever moves to a different architecture?

## References

- [package.json](/home/manuel/code/wesen/2026-03-30--pretext-wasm/package.json)
- [scripts/assemblyscript-trace-server.mjs](/home/manuel/code/wesen/2026-03-30--pretext-wasm/scripts/assemblyscript-trace-server.mjs)
- [pages/demos/assemblyscript-trace.html](/home/manuel/code/wesen/2026-03-30--pretext-wasm/pages/demos/assemblyscript-trace.html)
- [Dockerfile.explorer](/home/manuel/code/wesen/2026-03-30--pretext-wasm/Dockerfile.explorer)
- [/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md](/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md)
- [/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md](/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md)
- [/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/applications/pretext.yaml](/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/applications/pretext.yaml)
- [/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml](/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml)
- [/home/manuel/code/wesen/2026-03-27--hetzner-k3s/ttmp/2026/03/28/HK3S-0012--deploy-pretext-explorer-as-standalone-k3s-app/design-doc/01-pretext-explorer-deployment-design-and-implementation-plan.md](/home/manuel/code/wesen/2026-03-27--hetzner-k3s/ttmp/2026/03/28/HK3S-0012--deploy-pretext-explorer-as-standalone-k3s-app/design-doc/01-pretext-explorer-deployment-design-and-implementation-plan.md)
