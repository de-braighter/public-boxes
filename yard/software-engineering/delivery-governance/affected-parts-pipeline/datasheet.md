---
id: concept-affected-parts-pipeline
type: concept
status: active
version: "1.2.1"
releases:
  - version: "1.2.1"
    from_version: "1.2.0"
    policy: optional
    tier: no-op
  - version: "1.2.0"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: ".github/workflows/**"
summary: >-
  One GitHub Actions workflow for a repository with backend and frontend: it
  builds only the affected parts and ends in one check that main requires.
tags:
  - software-engineering
  - delivery
  - ci
  - github-actions
  - monorepo
category: continuous-integration
adoption:
  tier: ai-guided
  guide: adoption/add-pipeline.md
  why_not_deterministic: "An administrator sets the required check, and the folders of the parts differ per repository."
when_to_use:
  - "One GitHub repository that holds a Spring Boot backend and an Angular frontend"
  - "Repositories with required checks, where a check that is skipped must not block a merge"
when_not_to_use:
  - "Repositories with one part (one job is enough)"
  - "Large repositories with dozens of packages (use a build tool that knows their graph)"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires: []
  provides:
    - continuous-integration
  requires_capabilities: []
  conflicts_with: []
---

# Pipeline for the Affected Parts

This product box gives a repository with several parts one workflow. A script of 30 lines reads which files changed, and only the parts they belong to are built. The last job, `gate`, always answers, so `main` needs one required check only. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A change of the documentation builds nothing, a change of one side builds that side and the browser journey | Someone must keep `parts.json` true |
| An unknown file builds everything, so a forgotten entry costs minutes, not a fault | New files at the root are slow until they are listed |
| No action of a third party, only pinned ones of GitHub | The pins need updates, by Dependabot for example |

## Structural Datasheet

```mermaid
flowchart LR
  Pull["pull request"] --> Scope["scope: affected-parts.mjs"]
  Scope -- "backend/ or api/" --> Backend["backend: mvnw verify"]
  Scope -- "frontend/ or api/" --> Frontend["frontend: npm run verify"]
  Scope -- "either" --> Browser["browser: npm run e2e"]
  Backend --> Gate["gate: the required check"]
  Frontend --> Gate
  Browser --> Gate
```

```text
.github/workflows/verify.yml
tools/affected-parts.mjs     # prints backend=true, frontend=false
tools/parts.json             # which folders belong to which part, and what is only a document
.node-version
```

## Mandatory Agent Rules

1. **One Required Check:** The branch rule of `main` MUST require `gate` and MUST NOT require `backend`, `frontend` or `browser`, because a skipped job gives no result to wait for.
2. **Every Job Reaches the Gate:** A new job MUST be listed under `needs` of `gate`.
3. **Declare What a Part Reads:** A part MUST list every folder that its build reads, such as `api/` for both sides.
4. **Documents Only:** A path MUST stand under `documents` only when no build and no test reads it.
5. **Build Everything on `main`:** A push to `main` MUST build all parts.
6. **Never Pass by Force:** Agents MUST NOT add `continue-on-error`, `|| true` or a narrower path to turn a run green.
7. **Pin and Limit:** Each action MUST be pinned to a full commit SHA, `permissions` MUST stay `contents: read`, and each job MUST have `timeout-minutes`.
8. **Same Command as at Home:** Each job MUST call the command that a developer calls, and MUST NOT hold build logic of its own.

## DO and DON'T Examples

### DO: Add a Part With What It Reads

```json
{ "parts": { "backend": ["backend/", "api/"], "worker": ["worker/", "api/"] }, "documents": ["docs/", "README.md"] }
```

### DON'T: Filter the Whole Workflow or Hide a Failure

```yaml
on:
  pull_request:
    paths: ["backend/**"]      # VIOLATION: without a run, the required check waits forever
jobs:
  backend:
    continue-on-error: true    # VIOLATION: the gate passes a broken backend
```
