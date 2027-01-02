---
id: concept-istqb-test-strategy
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "docs/testing/**"
summary: >-
  Establishes a project-tailored English ISTQB Test Strategy defining product
  risk classes, test levels, entry/exit criteria, and defect severity via skill.
tags:
  - quality-engineering
  - test-management
  - istqb
  - test-strategy
  - risk-based-testing
  - skills
category: test-strategy
parameters:
  output-dir:
    type: string
    default: "docs/testing"
    description: "Repository-relative directory housing ISTQB test management documents."
when_to_use:
  - "Concrete software projects needing a tailored ISTQB Test Strategy aligned with their real stack, risks, test levels, and CI gates"
  - "Engineering teams establishing formal entry/exit criteria and defect severity rules prior to authoring a project Test Concept"
when_not_to_use:
  - "Disposable one-file prototypes without production releases or quality gates"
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
    - concept-ai-first-markdown
    - concept-portable-agent-skills
  conflicts_with: []
---

# ISTQB Project Test Strategy

This product box governs the creation and maintenance of a project-specific English **ISTQB Test Strategy** (`docs/testing/test-strategy.md`), bundling a starter template ([files/test-strategy.template.md](./files/test-strategy.template.md)) and the `specyard-istqb-test-strategy` companion skill. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Grounds product risk classes, test levels, and entry/exit criteria in the project's actual stack and CI pipelines | Requires upfront stakeholder alignment on business risk appetite and non-functional quality targets |
| Bundled `specyard-istqb-test-strategy` skill inspects real repository artifacts and blocks `TBD` / `TODO` filler | Strategy must be reviewed when new architecture tiers or external integrations are introduced |

## Structural Datasheet

```mermaid
flowchart LR
  Project["Project Manifest, Briefs, Tests & CI Workflows"] --> Skill["specyard-istqb-test-strategy (--dry-run -> --confirm)"]
  Skill --> Strategy["docs/testing/test-strategy.md (ISTQB Test Strategy)"]
  Strategy --> Scanner["Yardmaster ISTQB H2 & Zero-Placeholder Gate"]
```

```text
docs/testing/
  test-strategy.md    # Project-specific English ISTQB Test Strategy
```

## Mandatory Agent Rules

1. **Delegate Strategy Synthesis & Auditing to `specyard-istqb-test-strategy`:** Agents MUST execute `specyard-istqb-test-strategy` in `--dry-run` mode first to inspect discovered project stacks, test runners, and open risk questions before passing `--confirm` to write or update `<output-dir>/test-strategy.md`.
2. **Include All Six Normative ISTQB H2 Sections:** `test-strategy.md` MUST contain `## Test Objectives and Scope`, `## Product Risk Taxonomy and Risk Levels`, `## Test Levels and Automation Pyramid`, `## Entry and Exit Criteria`, `## Defect Management and Severity Classification`, and `## Test Independence, Tools, and Environments`.
3. **Prohibit Placeholder Boilerplate:** Agents MUST NOT commit `TBD`, `TODO`, `FIXME`, or `Lorem ipsum` placeholders; unresolved domain risks MUST be clarified with the user prior to confirmation.

## DO and DON'T Examples

### DO: Analyze Concrete Project Artifacts via `specyard-istqb-test-strategy`

```bash
node .agents/skills/specyard-istqb-test-strategy/scripts/generate-test-strategy.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"
```

### DON'T: Commit Generic Unfilled Boilerplate Detached From the Project

```markdown
## Product Risk Taxonomy and Risk Levels
- Risk 1: TBD (TODO: fill in later)
```
