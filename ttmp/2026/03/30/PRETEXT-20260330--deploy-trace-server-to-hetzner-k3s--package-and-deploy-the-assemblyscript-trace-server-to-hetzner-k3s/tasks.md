# Tasks

## TODO

- [x] Inspect the Hetzner K3s repo and existing app deployment conventions
- [x] Inspect the trace server runtime and packaging constraints in the Pretext repo
- [x] Write a deployment plan and auth recommendation
- [x] Break the implementation into source-repo, GitOps, auth, and bootstrap slices
- [x] Implement source-side trace-server container packaging
- [x] Promote `assemblyscript` to a runtime dependency for the trace server image
- [x] Add a local container smoke-validation path for `/health`
- [x] Add GHCR publishing workflow for the trace-server image
- [x] Choose stable image naming and tag conventions for the trace-server image
- [ ] Add Hetzner K3s namespace, deployment, service, ingress, and Argo `Application`
- [ ] Add Vault-backed Traefik basic-auth resources for the trace-server ingress
- [ ] Add Vault policy/role entries and a replayable secret-seeding helper for the shared password
- [ ] Validate the GitOps manifests locally with Kustomize
- [ ] Bootstrap the Argo application and validate the live deployment path
- [ ] Record the implementation diary with commands, validation notes, and commit hashes
