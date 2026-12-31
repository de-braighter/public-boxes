---
id: concept-github-squash-delivery
type: concept
status: active
version: "1.3.0"
releases:
  - version: "1.3.0"
    from_version: "1.2.0"
    policy: optional
    tier: no-op
  - version: "1.2.0"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: mandatory
    tier: no-op
scope: "global"
summary: >-
  Enforces single-PR squash delivery (with optional strict phase isolation), SHA-pinned
  GitHub Actions CI, clean squash PR bodies, AI provenance trailers, and PR/merge skills.
tags:
  - github
  - squash-merge
  - ci
  - git-trailers
  - skills
category: delivery-governance
when_to_use:
  - "GitHub repositories protecting main with squash-only pull requests and automated Yardmaster CI gates"
  - "Teams and research projects tracking exact AI model, effort, and token provenance across commits"
when_not_to_use:
  - "Throwaway local scratchpads without remote Git hosting or pull-request review"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-portable-agent-skills
  conflicts_with: []
---

# GitHub Squash Delivery, Provenance Trailers, and CI Hardening

This product box governs branch protection, single-PR squash delivery with Design Notes (plus optional strict phase isolation when `require_active_blueprint: true`), clean squash-merge commit bodies with `AI-*` provenance trailers, supply-chain-hardened GitHub Actions workflows, and cross-agent PR/merge automation skills. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Ships Design Notes, catalog updates, and code atomically in one reviewable squash PR | Requires `strict` up-to-date branch checks when multiple agents open PRs concurrently |
| Skips heavy builds and test suites automatically on documentation-only PRs | Agents must read exact transcript token counts or explicitly record `unavailable` |
| Preserves clean rationale and exact `AI-*` trailers in `git log` after squash merges | Optional `require_active_blueprint: true` mode adds three-PR ceremony if enabled |

## Structural Datasheet

```mermaid
flowchart LR
  Branch["Feature Branch"] --> PR["Governed Squash PR (Design Note + Catalog + Code)"]
  PR --> CI["yardmaster CI (SHA-pinned Actions + Fitness & Tests)"]
  CI --> Merge["Squash Merge (PR_TITLE + Clean Rationale + AI-* Trailers -> main)"]
```

```text
.github/
  workflows/yardmaster.yml          # SHA-pinned, least-privilege, phase-tailored CI gate
  PULL_REQUEST_TEMPLATE/            # Commit-clean templates for brief, blueprint, implementation
.agents/skills/{specyard-pr,specyard-merge}/
.claude/skills/{specyard-pr,specyard-merge}/
```

## Mandatory Agent Rules

1. **Never Push Directly to `main`:** Agents MUST create a dedicated branch from up-to-date `origin/main` for every change and deliver exclusively via pull request.
2. **Single-PR Cohesive Delivery (Default):**
   - Design Notes (`docs/design-notes/DN-*.md`), Yard catalog updates, and technical implementation (`src/`, `tests/`, `.github/`, configs) MAY ship together in a single cohesive pull request using a Conventional Commit title (`feat|fix|refactor|docs|test|ci|chore(\([a-z0-9-]+\))?: ...`).
   - Only workbenches explicitly opting into `governance.require_active_blueprint: true` enforce legacy three-PR phase isolation (`brief -> blueprint -> implementation`).
3. **Write Commit-Clean PR Bodies:** Because `PR_BODY` becomes the permanent `main` squash commit message, agents MUST include a concise **Why** and **Key Changes/Decisions** summary and MUST NOT include `- [ ]` / `- [x]` checkbox lists.
4. **Append Exact Provenance Trailers:** Every commit and `PR_BODY` MUST end with RFC-822 trailers: either `AI-Agent: none` (for purely human work) or `AI-Agent`, `AI-Model`, `AI-Effort`, and `AI-Tokens` (exact measured transcript tokens, or `unavailable` — estimating is forbidden).
5. **Pin CI Actions by Full Commit SHA:** Every third-party `uses:` step in `.github/workflows/*.yml` MUST pin a 40-character hexadecimal commit SHA alongside an explicit minimal `permissions:` block.
6. **Fit the CI Job to the Stack:** `files/yardmaster.workflow.yml` is written for an npm project. A repository of another stack MUST keep the pinned actions and the `permissions:` block, and MUST replace the npm steps by its own build, such as `./mvnw --batch-mode verify`. The skills run on Node.js in every stack.
7. **Human Confirmation Before Merge:** Agents MUST wait for green CI checks and explicit human confirmation before executing a squash merge, and MUST sync local `main` immediately afterward.

## DO and DON'T Examples

### DO: Phase-Aligned Title, Checkbox-Free Rationale Body, and Exact Trailers

```text
docs(blueprint): add Blueprint 07 and delivery-governance product box

### Why
Enforces causal ordering between briefs, blueprints, and implementation in CI while automating governed squash merges across coding agents.

### Key Decisions
- Classify PR phase deterministically from git diff against origin/main.
- Compile Product Box skills natively to .agents/skills/ and .claude/skills/.

AI-Agent: Antigravity
AI-Model: Gemini 4 Carbon
AI-Effort: medium
AI-Tokens: 412800 (in=18400,cache=389200,out=5200)
```

### DON'T: Mix Phases, Include Checkboxes, or Guess Token Counts

```text
Update CI and add blueprint

- [x] Ran tests
- [x] Updated docs

AI-Tokens: ~50k estimated
```
