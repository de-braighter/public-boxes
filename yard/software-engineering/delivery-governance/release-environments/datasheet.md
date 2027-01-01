---
id: concept-release-environments
type: concept
status: active
version: "1.0.3"
releases:
  - version: "1.0.3"
    from_version: "1.0.2"
    policy: optional
    tier: no-op
  - version: "1.0.2"
    from_version: "1.0.1"
    policy: optional
    tier: no-op
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{Dockerfile,deploy/**,tools/deploy.mjs,.github/workflows/**}"
summary: >-
  One image with backend and page that goes through test to production after a
  yes, returns by itself when it is not healthy, and can be set back by hand.
tags:
  - software-engineering
  - delivery
  - containers
  - environments
  - rollback
  - github-actions
category: delivery-governance
adoption:
  tier: ai-guided
  guide: adoption/add-release-environments.md
  why_not_deterministic: "Hosts, addresses, secrets and the people who approve differ per team."
when_to_use:
  - "A Spring Boot backend and an Angular page that are released together"
  - "Teams with one or a few hosts that run Docker"
when_not_to_use:
  - "Releases without any interruption, which need several instances and a balancer"
  - "Platforms that build and release by themselves, such as Heroku or Cloud Foundry"
cost:
  complexity: 3
  setup_effort: 3
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
    - typescript-angular
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-container-health-and-graceful-shutdown
    - concept-expand-contract-migrations
    - concept-affected-parts-pipeline
  provides:
    - release-pipeline
  requires_capabilities:
    - service-telemetry
  conflicts_with: []
---

# Release Environments

This product box brings each merge into operation. The pipeline builds one image, and the same image goes to `test` and, after a yes, to `production`. The way back is the same workflow with an earlier image. It fits [Container Health](../../../operations-engineering/observability-operations/container-health-and-graceful-shutdown/datasheet.md) to Spring Boot and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A release that does not get healthy is replaced by the previous one | The service is away for some seconds at each release |
| Page and API have one address, so no setting for other origins is needed | A change of a text in the page restarts the backend |
| The way back takes one click and no build | It holds only as long as migrations stay additive |

## Structural Datasheet

```mermaid
flowchart LR
  Verify["verify is green on main"] --> Image["image in ghcr.io, with bill of materials"]
  Image --> Test["environment test"]
  Test --> Yes{"yes of a person"}
  Yes --> Production["environment production"]
  Back["Run workflow: environment and earlier image"] --> Production
  Production -- "not healthy" --> Previous["previous image starts again"]
```

```text
Dockerfile                              # packs what the pipeline built, runs without root
Dockerfile.dockerignore
deploy/compose.yaml                     # one environment, values come from GitHub
tools/deploy.mjs                        # starts an image or returns to the previous one
.github/workflows/deliver.yml           # image, test, production
.github/workflows/deploy.yml            # one environment, also started by hand for the way back
backend/.../page/internal/PageConfiguration.java        # serves the page next to the API
backend/.../identity/internal/PageSecurityConfiguration.java  # only with the sign-in box
```

## Mandatory Agent Rules

1. **Build Once:** Production MUST receive the image that ran in `test`, named by its digest. A tag such as `latest` MUST NOT be deployed, and no environment MUST get a build of its own.
2. **People Release:** Agents MUST NOT approve, start or repeat a deployment to `production`, and MUST NOT change the rules of an environment. They MAY prepare the image and name it. `PRODUCTION_HAS_REVIEWERS` MUST NOT be set by an agent.
3. **Keep the Way Back:** The previous release MUST run on the new schema. A migration MUST only add, as `concept-expand-contract-migrations` says. Agents and people MUST NOT undo a migration to go back.
4. **Settings Outside the Image:** Addresses and secrets MUST come from the environment of GitHub. A secret MUST NOT stand in the image, in `compose.yaml` or in a log.
5. **Healthy Means Ready:** The state of the container MUST follow `/actuator/health/readiness`. Agents MUST NOT lengthen the waiting time to make a release pass.
6. **Little Power in the Container:** The user without root, `read_only`, `cap_drop` and the memory limit MUST stay. Port 8081 MUST NOT be published.
7. **Only Own Images:** The check of the image name in `deploy.yml` MUST stay. With `SIGNED_IMAGES`, the signature MUST be checked before each deployment.
8. **Only From a Green Main:** The condition of the job `image` MUST stay. `workflow_run` has access to secrets, so code of a pull request MUST NOT be checked out there.

## DO and DON'T Examples

### DO: Go Back by the Image of an Earlier Run

```bash
gh workflow run deploy.yml --field environment=production --field image="ghcr.io/team/shop@sha256:<digest>"
```

### DON'T: Build per Environment or Repair on the Host

```bash
docker build --build-arg STAGE=production .       # VIOLATION: nobody tested this image
ssh shop.example.com "vi compose.yaml"            # VIOLATION: the next release removes it
```
