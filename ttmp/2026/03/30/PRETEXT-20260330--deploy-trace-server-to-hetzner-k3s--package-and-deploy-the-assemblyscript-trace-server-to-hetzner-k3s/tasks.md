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
- [x] Add Hetzner K3s namespace, deployment, service, ingress, and Argo `Application`
- [x] Attempt a Vault-backed Traefik basic-auth path and document why the final implementation differs
- [x] Add Vault policy/role-backed image-pull secret resources for the trace-server Deployment
- [x] Validate the GitOps manifests locally with Kustomize
- [x] Bootstrap the Argo application and validate the live deployment path
- [x] Record the implementation diary with commands, validation notes, and commit hashes
- [x] Document the final simple-auth pattern as a reusable K3s operator playbook
