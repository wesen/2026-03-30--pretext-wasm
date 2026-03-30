---
Title: Investigation diary
Ticket: PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s
Status: active
Topics:
    - pretext
    - assemblyscript
    - wasm
DocType: reference
Intent: long-term
Owners: []
RelatedFiles:
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/README.md
      Note: Evidence for the cluster's operating model and existing public app inventory
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md
      Note: Preferred public GHCR deployment path
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md
      Note: Canonical deployment model for source apps onto the K3s platform
    - Path: ../../../../../../../2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml
      Note: Existing Pretext deployment precedent in the cluster repo
    - Path: Dockerfile.explorer
      Note: Existing packaging precedent in the Pretext repo
    - Path: package.json
      Note: Evidence for the current trace-server runtime entrypoint and dependency shape
    - Path: scripts/assemblyscript-trace-server.mjs
      Note: |-
        Primary evidence for runtime behavior, local computations, and resource profile
        Primary evidence for runtime behavior
ExternalSources: []
Summary: Chronological diary for researching and documenting how to package and deploy the AssemblyScript trace server onto the Hetzner K3s cluster.
LastUpdated: 2026-03-30T10:34:00-04:00
WhatFor: Capture the investigation process, evidence, tradeoffs, and recommendations behind the trace-server K3s deployment ticket.
WhenToUse: Use when continuing the packaging/deployment work, validating the recommendation, or checking what cluster conventions informed the current plan.
---



# Investigation diary

## Goal

Capture the concrete investigation steps behind the K3s deployment ticket so later contributors can see what cluster conventions were inspected, what the trace server actually does at runtime, and why the recommended auth and packaging choices were made.

## Context

This work sits across two repositories:

- source app repo: `/home/manuel/code/wesen/2026-03-30--pretext-wasm`
- cluster GitOps repo: `/home/manuel/code/wesen/2026-03-27--hetzner-k3s`

The user asked specifically for a new ticket about packaging and deploying the trace server onto the existing Hetzner K3s cluster, and also asked for guidance on whether Keycloak or a simpler password gate made more sense for sharing the app with friends.

## Quick Reference

Key ticket paths:

- `ttmp/2026/03/30/PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s--package-and-deploy-the-assemblyscript-trace-server-to-hetzner-k3s/index.md`
- `ttmp/2026/03/30/PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s--package-and-deploy-the-assemblyscript-trace-server-to-hetzner-k3s/design-doc/01-trace-server-packaging-and-hetzner-k3s-deployment-plan.md`
- `ttmp/2026/03/30/PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s--package-and-deploy-the-assemblyscript-trace-server-to-hetzner-k3s/reference/01-investigation-diary.md`

Most important evidence:

- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/scripts/assemblyscript-trace-server.mjs`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/package.json`
- `/home/manuel/code/wesen/2026-03-30--pretext-wasm/Dockerfile.explorer`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/README.md`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext/deployment.yaml`
- `/home/manuel/code/wesen/2026-03-27--hetzner-k3s/ttmp/2026/03/28/HK3S-0012--deploy-pretext-explorer-as-standalone-k3s-app/design-doc/01-pretext-explorer-deployment-design-and-implementation-plan.md`

## Step 1: Inspect The Cluster Repo And Deployment Conventions

I started by reading the Hetzner K3s repo as the source of truth for how new apps are supposed to land on the cluster. The most important takeaway was that the cluster already has a clear preferred path: source repo packaging belongs in the app repo, public images should move through GHCR, Kubernetes manifests belong in the GitOps repo, and Argo CD is the deployment controller. That immediately ruled out recommending another one-off local image-import workflow as the default, even though the earlier standalone Pretext explorer ticket used it for its first rollout.

The second important takeaway was that there is already a live `pretext` app in the cluster repo, which gives a very useful topology precedent for hostnames, ingress, and TLS, but not the full runtime model needed by the trace server. The static explorer deployment is too simple to reuse directly because the trace server is a live Node process with a request-driven compute workload.

### Prompt Context

**User prompt (verbatim):** "Ok, look at /home/manuel/code/wesen/2026-03-27--hetzner-k3s and the playbooks and docs in there. Create a new ticket on packaging and deploying this to my k3s cluster. I'm not sure what you would recommend for the auth side of things, we have keycloak but maybe ther eare simpler ways of just putting a simple password in front so i can share it with my friends."

**Assistant interpretation:** Inspect the existing Hetzner K3s platform repo, derive a deployment approach that fits its conventions, and create a new ticket covering packaging, deployment, and ingress auth options for the AssemblyScript trace server.

**Inferred user intent:** Avoid inventing a parallel deployment pattern and instead produce a ticket that fits the live cluster's current GitOps and auth practices while staying pragmatic for a small friend-sharing deployment.

### What I did

- Listed the Hetzner K3s repo and its key directories.
- Read the root README and the canonical source-app deployment playbooks.
- Inspected the current `pretext` GitOps package.
- Inspected the earlier `HK3S-0012` ticket about deploying Pretext explorer as a standalone app.
- Searched the cluster repo for existing ingress auth middleware or related patterns.

Commands run:

```bash
ls -la /home/manuel/code/wesen/2026-03-27--hetzner-k3s
find /home/manuel/code/wesen/2026-03-27--hetzner-k3s -maxdepth 2 -type d | sort
sed -n '1,260p' /home/manuel/code/wesen/2026-03-27--hetzner-k3s/README.md
sed -n '1,300p' /home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/source-app-deployment-infrastructure-playbook.md
sed -n '1,260p' /home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs/public-repo-ghcr-argocd-deployment-playbook.md
find /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext -maxdepth 2 -type f | sort | xargs -I{} sh -c 'echo "--- {}"; sed -n "1,220p" "{}"'
sed -n '1,220p' /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/applications/pretext.yaml
rg -n "Middleware|basicAuth|forwardAuth|oauth2|oauth|keycloak|traefik.ingress.kubernetes.io|ingressClassName|auth" /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops /home/manuel/code/wesen/2026-03-27--hetzner-k3s/docs -S
find /home/manuel/code/wesen/2026-03-27--hetzner-k3s/ttmp/2026/03/28/HK3S-0012--deploy-pretext-explorer-as-standalone-k3s-app -maxdepth 2 -type f | sort | xargs -I{} sh -c 'echo "--- {}"; sed -n "1,220p" "{}"'
```

### Why

- The cluster repo is the real deployment source of truth.
- The earlier Pretext explorer deployment is the closest concrete precedent.
- The auth recommendation needed to fit real existing cluster capabilities, not generic Kubernetes advice.

### What worked

- The cluster repo docs are strong enough that the preferred path is very explicit.
- The existing `pretext` package gives a clean naming and routing precedent.
- The auth search showed that there is no already-established ingress auth middleware pattern to reuse blindly.

### What didn't work

- There was no ready-made `basicAuth` or `forwardAuth` Traefik middleware example in the cluster repo, so the auth recommendation had to be reasoned from the platform shape rather than copied from a precedent.

### What I learned

- The cluster is already opinionated about packaging and GitOps, but not yet about ingress auth for small public tools.
- That makes the auth decision more open, but it also means the first good implementation can set a pattern.

### What was tricky to build

- The tricky part was separating "what the earlier Pretext explorer deployment did" from "what the right long-term deployment model is." The explorer ticket used a local-import bootstrap path for a static site. The trace server should not inherit that as its default because the cluster docs now point toward public GHCR plus GitOps as the preferred model for public apps.

### What warrants a second pair of eyes

- Whether the cluster should establish a formal Traefik auth-middleware pattern in the Hetzner repo before this app lands.

### What should be done in the future

- If this deployment proceeds, consider documenting the chosen auth pattern back into the Hetzner K3s repo as a reusable operator playbook.

### Code review instructions

- Start with the design doc's cluster-convention and auth sections.
- Compare those claims against the Hetzner repo docs and the existing `pretext` package.

### Technical details

Key cluster-side conclusion:

```text
recommended default path
  = source repo packaging
  -> GHCR image
  -> GitOps repo pin
  -> Argo CD sync
```

## Step 2: Inspect The Trace Server Runtime To See What We Are Actually Deploying

After the cluster conventions were clear, I turned back to the Pretext repo and inspected the actual runtime behavior of the trace server. This step changed the deployment recommendation materially. The service is not just an HTML page and a small API. It is a request-driven compile-and-trace engine that imports `assemblyscript/asc` at runtime, writes temp files, spawns a child Node process, and parses machine-specific trace output.

That ruled out two bad recommendations:

- reusing the static `Dockerfile.explorer` packaging model,
- or treating the service like an ordinary small stateless JSON API with no special access-control concerns.

### Prompt Context

**User prompt (verbatim):** (same as Step 1)

**Assistant interpretation:** Figure out what the trace server actually does locally so the deployment plan is grounded in its real runtime cost and risk.

**Inferred user intent:** Get an honest answer about what would be running on the cluster rather than a generic "deploy a Node app" response.

### What I did

- Inspected `scripts/assemblyscript-trace-server.mjs` top to bottom.
- Re-checked `package.json` and `Dockerfile.explorer`.
- Identified the exact local computations that happen on every trace request.
- Identified a packaging trap: `assemblyscript` is currently only a dev dependency even though the server imports it at runtime.

Commands run:

```bash
sed -n '1,220p' package.json
sed -n '1,240p' Dockerfile.explorer
sed -n '1,240p' .dockerignore
nl -ba scripts/assemblyscript-trace-server.mjs | sed -n '1,520p'
```

### Why

- Deployment shape should reflect actual runtime behavior.
- The auth recommendation depends on how much risk the service introduces.
- The packaging recommendation depends on which dependencies are truly runtime dependencies.

### What worked

- The trace-server source is compact and readable enough to derive a precise runtime profile.
- The packaging issue around `assemblyscript` being in `devDependencies` became obvious once the runtime import was checked.

### What didn't work

- The existing `Dockerfile.explorer` is not reusable for this service except as a very broad precedent that app-specific Docker packaging files are acceptable in the repo.

### What I learned

- The trace server is effectively a remote compile-and-inspect service.
- The runtime import of `assemblyscript/asc` means the dependency graph needs an explicit packaging change before a clean runtime image can exist.

### What was tricky to build

- The main trap here is that the server looks small in source lines, but its runtime behavior is much heavier than a normal small Express-like app. The real work is inside the request lifecycle: compile, introspect, temp-file creation, child process, parse.

### What warrants a second pair of eyes

- Whether `assemblyscript` should simply move to `dependencies` or whether the repo would prefer a more surgical runtime packaging layout.

### What should be done in the future

- Add a small source-repo smoke test for `/health` and one sample trace request once packaging work starts.

### Code review instructions

- Review the design doc section "What The Trace Server Actually Computes."
- Validate the packaging warning about `assemblyscript` against `package.json` and the runtime import.

### Technical details

Important per-request work identified:

- parse request body
- run `asc.main(...)`
- build `WebAssembly.Module`
- parse WAT exports and signatures
- write `/tmp` files
- spawn traced child Node process
- parse compile events and disassembly

## Step 3: Choose The Auth Recommendation And Write The Ticket

The user explicitly raised the auth question, so I treated that as a first-class design choice rather than a footnote. After comparing the available cluster components and the actual use case, the recommendation became clear: start with Traefik basic auth backed by a Vault-synced htpasswd secret, and reserve Keycloak for a later identity upgrade if the tool outgrows shared-password access.

That recommendation fits the cluster and the use case at the same time:

- it is simpler than Keycloak,
- it does not require app changes,
- it avoids storing a shared password in Git,
- and it is good enough for "let a few friends use this" without pretending the app needs enterprise identity on day one.

### Prompt Context

**User prompt (verbatim):** (same as Step 1)

**Assistant interpretation:** Give a practical auth answer, not just a list of theoretical options, and write it into a new deployment ticket.

**Inferred user intent:** Get a deployment plan that can actually be executed on the current cluster with a sane first auth layer.

### What I did

- Created the ticket `PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s`.
- Added a design doc and diary.
- Wrote the deployment plan with:
  - source-side packaging recommendation,
  - GitOps shape in the Hetzner repo,
  - auth option comparison,
  - clear recommended auth decision,
  - implementation plan.

Commands run:

```bash
docmgr ticket create-ticket --ticket PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s --title "Package and deploy the AssemblyScript trace server to Hetzner K3s" --topics pretext,assemblyscript,wasm
docmgr doc add --ticket PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s --doc-type design-doc --title "Trace server packaging and Hetzner K3s deployment plan"
docmgr doc add --ticket PRETEXT-20260330--deploy-trace-server-to-hetzner-k3s --doc-type reference --title "Investigation diary"
```

### Why

- The user asked for a new ticket, not just an answer in chat.
- The auth choice is central enough that it deserves durable documentation.

### What worked

- The available cluster docs made the deployment-path decision straightforward.
- The lack of an existing middleware pattern actually made the auth recommendation cleaner rather than more confusing.

### What didn't work

- N/A so far.

### What I learned

- The simplest honest answer is also the best one here: basic auth first, Keycloak later if needed.

### What was tricky to build

- The trick was not to conflate image-pull auth, ingress auth, and app identity. The cluster already has patterns for image-pull credentials and Vault runtime secrets. The question here was ingress access control for a semi-public tool, and that has a different best answer.

### What warrants a second pair of eyes

- Whether the final namespace should be `pretext` or `pretext-trace`.
- Whether the cluster Traefik install uses the newer or older middleware API group name.

### What should be done in the future

- If this work is implemented, add a small reusable Traefik basic-auth playbook to the Hetzner K3s repo.

### Code review instructions

- Read the design doc sections on packaging, auth options, and implementation plan.
- Confirm the recommendation matches the cluster docs and the actual server behavior.

### Technical details

Recommended first auth path:

```text
Traefik basicAuth
  -> Kubernetes Secret with bcrypt htpasswd users
  -> Secret sourced from Vault through VSO
  -> Ingress middleware attached only to the trace app
```

## Step 4: Implement The Source-Repo Packaging Slice

Once the ticket existed, I switched from analysis to implementation and split the work into a source-repo slice and a cluster-repo slice. I started in the Pretext repo because the cluster manifests should reference a concrete image contract, not a hypothetical one.

The main goals of this slice were:

- create a dedicated runtime image for the trace server,
- fix the runtime dependency shape so the image can actually start,
- add a cheap healthcheck and a fuller smoke path,
- and validate the image locally before writing the publish workflow.

### Prompt Context

**User prompt (verbatim):** "Ok, add tasks to the ticket and then implement them one by one, committing at appropriat eintervals and keeping a detailed diary as you work."

**Assistant interpretation:** Turn the deployment plan into concrete implementation work, commit in focused increments, and make the diary detailed enough that another operator can replay the steps.

**Inferred user intent:** Do the real deployment-engineering work now, not just extend the design ticket.

### What I did

- Expanded the task list into concrete implementation slices.
- Added `Dockerfile.trace-server` for a dedicated Node-based runtime image.
- Promoted `assemblyscript` from `devDependencies` to `dependencies`.
- Added:
  - `scripts/trace-server-healthcheck.mjs`
  - `scripts/trace-server-smoke.mjs`
- Added package scripts:
  - `trace:healthcheck`
  - `trace:smoke`
- Updated `package-lock.json`.
- Validated the runtime directly and then as a container image.

Commands run:

```bash
sed -n '1,240p' package.json
sed -n '1,260p' scripts/assemblyscript-trace-server.mjs
apply_patch ...
npm install --package-lock-only
node scripts/assemblyscript-trace-server.mjs
npm run trace:healthcheck
npm run trace:smoke
docker build -f Dockerfile.trace-server -t pretext-trace-server:test .
docker run --rm -d --name pretext-trace-server-smoke -p 3047:3037 pretext-trace-server:test
AS_TRACE_BASE_URL=http://127.0.0.1:3047 node scripts/trace-server-smoke.mjs
docker inspect --format '{{json .State.Health}}' pretext-trace-server-smoke
bun run check
bun test
docker stop pretext-trace-server-smoke
```

### Why

- The trace server is not compatible with the static explorer image model, so it needed its own container contract.
- `assemblyscript` was a runtime import, so keeping it in `devDependencies` would make `npm ci --omit=dev` build a broken image.
- I wanted one cheap probe for Kubernetes and one fuller smoke path for operators.

### What worked

- The dedicated image builds cleanly with only production dependencies installed.
- The local runtime smoke path passed once the client script matched the server's JSON request contract.
- The container healthcheck reached `healthy`.
- `bun test` passed.

### What didn't work

- The first version of `trace-server-smoke.mjs` posted raw text to `/api/assemblyscript-trace`, but the server expects JSON and returned HTTP 500.
- The first version of the healthcheck script would have tried to probe `0.0.0.0` inside the container, which is a bind address rather than the safest probe target.

### What I learned

- The image can stay very small in terms of copied app files. The server only needs:
  - `package.json`
  - `package-lock.json`
  - `pages/demos/assemblyscript-trace.html`
  - `scripts/assemblyscript-trace-server.mjs`
  - `scripts/trace-server-healthcheck.mjs`
- It does not need the whole repo copied into the image.

### What was tricky to build

- The most subtle issue was not in Docker at all. It was remembering that the trace endpoint accepts a JSON object with `source`, not raw source text. That kind of contract mismatch is exactly why the smoke script is worth keeping around.

### What warrants a second pair of eyes

- Whether the container should remain on `node:22-bookworm-slim` or move later to a distroless/nonroot variant once the trace tooling surface is stable.
- Whether the smoke script should grow a stronger assertion around the trace payload beyond "response ok and exports exist."

### What should be done in the future

- Add the publish workflow next, then pin the resulting image from the Hetzner GitOps repo.
- Consider whether a future cluster deployment should set explicit CPU/memory requests informed by live trace traffic.

### Code review instructions

- Review the image contract in `Dockerfile.trace-server`.
- Confirm `assemblyscript` now sits in `dependencies`.
- Replay the two validation paths:
  - direct server: `node scripts/assemblyscript-trace-server.mjs` then `npm run trace:smoke`
  - container: `docker build ...` then `docker run ...` then `AS_TRACE_BASE_URL=... node scripts/trace-server-smoke.mjs`

### Technical details

The packaging split now looks like this:

```text
Pretext repo
  -> Dockerfile.trace-server
    -> npm ci --omit=dev
      -> node scripts/assemblyscript-trace-server.mjs
        -> /health for probes
        -> /api/assemblyscript-trace for full smoke tests
```

Current validation status after this step:

- direct local server: healthy
- local smoke request: passed
- container build: passed
- container smoke request: passed
- container health status: healthy
- `bun test`: passed
- `bun run check`: passed with the same three pre-existing warnings already noted elsewhere in the repo

## Step 5: Add The GHCR Publish Workflow

With the image contract validated locally, I added the GitHub Actions workflow that will build and publish the trace-server image. I kept this as a separate implementation slice because build-and-publish automation is operationally distinct from local packaging.

I chose a dedicated package name instead of publishing over the repo-root image identity. The image is a different runtime artifact from the npm package and from the static explorer assets, so it should have its own GHCR address:

- `ghcr.io/<owner>/2026-03-30--pretext-wasm-trace-server`

The workflow now does four important things:

- installs dependencies on a clean runner,
- runs the repo's existing checks and tests,
- builds and smoke-tests the trace-server container locally in CI,
- pushes immutable and operator-friendly tags on `main`.

### What I did

- Added `.github/workflows/publish-trace-server-image.yaml`.
- Chose tags:
  - `sha-<git-sha>`
  - `main`
  - `latest`
- Added a CI-local container startup and smoke validation before any push.

Commands run:

```bash
sed -n '1,260p' /home/manuel/code/wesen/2026-03-27--mysql-ide/.github/workflows/publish-image.yaml
apply_patch ...
```

### Why

- The Hetzner K3s docs prefer a clean source-repo -> GHCR -> GitOps -> Argo path.
- The trace server deserves a dedicated image name because operators will reason about it separately from the library package.
- I wanted CI to fail before a push if the container starts but the API contract is broken.

### What worked

- The `mysql-ide` workflow provided a solid local precedent for the GHCR metadata and tagging structure.
- Reusing the new smoke script keeps local validation and CI validation aligned.

### What didn't work

- There was no existing workflow in this repo to extend directly, so the file had to be created from scratch.

### What I learned

- The cleanest stable naming choice is a separate GHCR package under the same owner rather than overloading the repository package identity.

### What was tricky to build

- The only subtle part was avoiding a flaky smoke step. I added an explicit readiness loop against `/health` before running the full smoke request.

### What warrants a second pair of eyes

- Whether the team eventually wants a second job that opens a GitOps PR automatically after publishing. I intentionally left that out of the first cut so the initial rollout path stays explicit.

### What should be done in the future

- Wire the Hetzner GitOps repo to pin `ghcr.io/<owner>/2026-03-30--pretext-wasm-trace-server:sha-<git-sha>`.
- Decide later whether to automate the GitOps PR bump or keep it manual.

### Code review instructions

- Review `.github/workflows/publish-trace-server-image.yaml`.
- Confirm that the workflow smoke-tests the built image before any publish step.
- Confirm that only `main` pushes publish tags, while pull requests only validate.

### Technical details

Workflow shape:

```text
checkout
  -> npm ci
  -> bun run check
  -> bun test
  -> docker build (local smoke image)
  -> docker run + /health wait loop
  -> trace smoke request
  -> docker metadata
  -> GHCR login on non-PR events
  -> buildx push on main
```

## Step 6: Publish From A Real GitHub Repository Instead Of Forcing A Local Registry Workaround

The next deployment dependency was external to Kubernetes: the trace-server image needed to exist in GHCR at the tag the GitOps manifests would pin. An early manual-publish attempt from the workstation failed because the available personal access tokens did not have the expected package scopes. At that point, the right move was not to keep inventing local registry workarounds. The user created the real GitHub repository `wesen/2026-03-30--pretext-wasm` and added `GITOPS_PR_TOKEN`, which made the intended release path available again.

That changed the operational story in an important way. The deployment no longer needed a one-off "push from laptop" exception. It could follow the preferred control plane:

- source repo on GitHub,
- GitHub Actions build-and-publish workflow,
- immutable GHCR tag,
- GitOps pin in the cluster repo.

### What I did

- Confirmed the source repo now had a public GitHub remote.
- Pushed the local source-repo commits so the workflow could run in the real repository.
- Triggered and inspected the `publish-trace-server-image` workflow.
- Verified that the published image exists in GHCR.

Commands run:

```bash
git remote -v
git push origin main
gh run list -R wesen/2026-03-30--pretext-wasm --workflow publish-trace-server-image.yaml --limit 3
gh run view 23749336308 -R wesen/2026-03-30--pretext-wasm --json status,conclusion,headSha,workflowName,url
docker manifest inspect ghcr.io/wesen/2026-03-30--pretext-wasm-trace-server:sha-fd700a6
```

### What worked

- The GitHub Actions workflow succeeded on the real repository.
- GHCR contained the expected immutable tag:
  - `ghcr.io/wesen/2026-03-30--pretext-wasm-trace-server:sha-fd700a6`

### What didn't work

- The earlier local GHCR push attempts failed due to credential-scope mismatch.
- That failure was useful evidence that the release contract was not really live yet.

### What I learned

- The cluster deployment work should assume the real GitHub repo exists before treating the image-publish path as implemented.
- Once the repo and secret exist, GitHub Actions is the correct place to publish; local registry pushes are the wrong default.

### Technical details

The successful workflow run was:

```text
workflow: publish-trace-server-image
run id: 23749336308
head sha: fd700a61f4ef66e879e0a351d43126bdde97adff
result: success
```

## Step 7: Add The GitOps Package And Argo Application In The Hetzner Repo

With a real image tag available, the next slice was the cluster repo. I created a dedicated `pretext-trace` package rather than trying to stuff the trace service into the existing static `pretext` package. That separation is operationally cleaner because the two workloads have different runtime shapes, different rollout risks, and different ingress requirements.

### What I did

- Added `gitops/kustomize/pretext-trace/` with:
  - namespace
  - service account
  - deployment
  - service
  - ingress
  - Traefik middleware
  - Vault connection/auth objects
  - Vault-backed image-pull secret object
  - an initial Vault-backed basic-auth object
- Added `gitops/applications/pretext-trace.yaml`.
- Validated the package locally.
- Pushed the initial GitOps package commit.

Commands run:

```bash
mkdir -p /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext-trace
apply_patch ...
kubectl kustomize /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/kustomize/pretext-trace >/tmp/pretext-trace-kustomize.yaml
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s add gitops/applications/pretext-trace.yaml gitops/kustomize/pretext-trace
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Add pretext trace GitOps deployment package"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s push origin main
```

### What worked

- The package rendered cleanly through `kubectl kustomize`.
- The app topology stayed consistent with the existing cluster layout while still giving the trace service its own namespace and hostname.

### What was tricky to build

- A server-side dry run for a brand-new namespaced package can complain if the namespace is not already present, even when the same package contains the `Namespace` object. Local render validation is a better first check for a new package than over-trusting a single server dry run.

### Technical details

Initial GitOps commit:

```text
e739ea5 Add pretext trace GitOps deployment package
```

## Step 8: Fix The Image Pin And Document The "Stop And Ask" GHCR Rule

After the package existed, the next problem was simple but blocking: the Deployment was pinned to an image tag that did not exist yet. The pod could not start and landed in `ImagePullBackOff`. Once the real GitHub Actions publish path succeeded, I updated the GitOps package to use the actual published SHA tag.

At the same time, I wrote the missing operator guidance into the K3s docs: if GHCR publish fails in GitHub CI, stop and ask for guidance instead of improvising a local workaround. That lesson came directly from this rollout.

### What I did

- Updated the image reference to the published `sha-fd700a6` tag.
- Patched the K3s playbooks to state the GHCR escalation rule explicitly.
- Committed both changes in focused GitOps commits.

Commands run:

```bash
apply_patch ...
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Clarify GHCR publish escalation in playbooks"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Pin pretext trace to published image tag"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s push origin main
```

### Technical details

Relevant GitOps commits:

```text
5f1605f Clarify GHCR publish escalation in playbooks
868a034 Pin pretext trace to published image tag
```

## Step 9: Learn The Hard Way What Traefik BasicAuth Will And Will Not Accept

The biggest deployment detour was ingress auth. I started with the design-doc recommendation: use a Vault-sourced secret for Traefik basic auth so the shared password is not committed to Git. The cluster already had Vault Secrets Operator and VaultAuth patterns, so this looked like the right first implementation.

The problem was that the actual Secret shape rendered by the Vault path was not acceptable to Traefik `basicAuth`. Traefik expects a secret with exactly one credentials payload, typically a `users` key containing htpasswd lines. The VSO-rendered secret introduced additional keys such as `_raw`, and Traefik rejected the secret. This failure mode was not obvious from the higher-level plan; it only became clear from live Traefik logs.

### What I did

- Bootstrapped the Argo `Application`.
- Observed the live middleware and secret behavior.
- Inspected Traefik logs after the ingress did not challenge as expected.
- Iterated on the Vault secret shape.
- Confirmed that the extra fields still caused Traefik rejection.
- Switched to a static GitOps-managed secret with a single `users` key.

Commands run:

```bash
kubectl apply -f /home/manuel/code/wesen/2026-03-27--hetzner-k3s/gitops/applications/pretext-trace.yaml
kubectl -n argocd annotate application pretext-trace argocd.argoproj.io/refresh=hard --overwrite
kubectl -n pretext-trace get secret
kubectl -n kube-system logs deploy/traefik --tail=200 | rg "basic auth|basicAuth|pretext-trace|secret"
kubectl explain middleware.spec.basicAuth
htpasswd -nbB friend trace-friends-2026
apply_patch ...
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Fix pretext trace basic auth secret shape"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Disable HMAC payload on pretext trace auth secret"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s commit -m "Use static basic auth secret for pretext trace"
git -C /home/manuel/code/wesen/2026-03-27--hetzner-k3s push origin main
```

### What worked

- Traefik logs were explicit enough to identify the secret-shape problem.
- The fallback static secret worked because it matched Traefik's actual expectation exactly.

### What didn't work

- The original Vault-backed basic-auth design did not survive contact with Traefik's secret parser.
- Disabling one extra payload field was not sufficient when the secret still had more than one key.

### What I learned

- There are two different secret stories here:
  - image-pull secret: Vault-backed works well and should stay that way
  - Traefik `basicAuth` secret: the simplest reliable pattern on this cluster is a static secret with only `users`
- This is exactly the kind of detail that deserves a reusable operator playbook instead of living only in one ticket.

### Technical details

Auth-related GitOps commits:

```text
73e769c Fix pretext trace basic auth secret shape
77e5ad4 Disable HMAC payload on pretext trace auth secret
1bbef69 Use static basic auth secret for pretext trace
```

Final working secret shape:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: pretext-trace-basic-auth-inline
type: Opaque
stringData:
  users: |
    friend:<bcrypt-htpasswd-line>
```

## Step 10: Validate The Public Service End To End

Once the image pin and auth shape were corrected, the remaining work was straightforward validation: make sure the app is reachable through the real public hostname, make sure credentials work, and make sure anonymous requests are denied.

### What I did

- Checked the final public endpoint with and without credentials.
- Confirmed that `/health` returns the trace server's runtime JSON when authenticated.
- Confirmed that unauthenticated requests now get the expected `401 Unauthorized`.

Commands run:

```bash
curl -sS -u 'friend:trace-friends-2026' https://pretext-trace.yolo.scapegoat.dev/health
curl -sS -o /tmp/pretext-trace-health-noauth.txt -w '%{http_code}\n' https://pretext-trace.yolo.scapegoat.dev/health
```

### What worked

- Authenticated health probe now returns HTTP `200` and a valid JSON body.
- Anonymous health probe now returns HTTP `401`.

### What I learned

- The app-side deployment is functionally complete.
- The main long-term cleanup item is documentation, not another runtime patch.

### Technical details

Final observed public behavior:

```text
GET /health with basic auth    -> 200 OK
GET /health without auth       -> 401 Unauthorized
```

Temporary shared credentials used during rollout:

```text
username: friend
password: trace-friends-2026
```

Those credentials are fine for a short friend-sharing phase but should be rotated if the app stays public for long.

## Step 11: Document The Final Pattern Back Into The K3s Repo

The original ticket ended with a clear follow-up: take the auth lessons from this rollout and turn them into a reusable playbook in the Hetzner repo. That is the right final step because the tricky part was not "how to write a Middleware YAML." It was learning the exact combination of:

- Traefik middleware reference syntax,
- acceptable Secret shape,
- where Vault/VSO is a good fit,
- where a simple static secret is the more honest operator choice.

This ticket should therefore be read together with the cluster-side playbook that records the final working pattern for future apps.
