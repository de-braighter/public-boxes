---
id: concept-istqb-test-concept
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
  Produces a concrete English ISTQB / ISO-29119-3 Test Concept mapping project
  briefs and blueprints to test items, risk priorities, techniques, and traceability.
tags:
  - quality-engineering
  - test-management
  - istqb
  - iso-29119
  - test-concept
  - traceability
  - skills
category: test-concept
parameters:
  output-dir:
    type: string
    default: "docs/testing"
    description: "Repository-relative directory housing ISTQB test management documents."
when_to_use:
  - "Concrete software projects translating an active ISTQB Test Strategy and project specifications into risk-prioritized test items, design techniques, and requirement traceability"
when_not_to_use:
  - "Repositories that have not yet established an active ISTQB Test Strategy (adopt concept-istqb-test-strategy first)"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-istqb-test-strategy
    - concept-portable-agent-skills
  conflicts_with: []
---

# ISTQB and ISO/IEC/IEEE 29119-3 Project Test Concept

This product box governs the creation and maintenance of a concrete English **ISTQB Test Concept (Master / Level Test Plan)** (`docs/testing/test-concept.md`), bundling a starter template ([files/test-concept.template.md](./files/test-concept.template.md)) and the `specyard-istqb-test-concept` companion skill. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Directly links every active project Brief and Blueprint (*Test Basis*) to concrete Test Items and automated verification suites | Must be re-run or updated whenever new Briefs or Blueprints become `active` |
| Applies explicit ISTQB black-box and white-box test design techniques (Equivalence Partitioning, Boundary Value Analysis, Decision Tables, State Transitions) | Requires `test-strategy.md` to exist first so risk classes remain consistent |

## Structural Datasheet

```mermaid
flowchart LR
  Strategy["docs/testing/test-strategy.md"] --> Skill["specyard-istqb-test-concept (--dry-run -> --confirm)"]
  Basis["Active Briefs, Blueprints, Tests & E2E Suites"] --> Skill
  Skill --> Concept["docs/testing/test-concept.md (Test Items + Techniques + Traceability)"]
```

```text
docs/testing/
  test-strategy.md    # Upstream prerequisite
  test-concept.md     # Concrete project ISTQB Test Concept & Traceability Matrix
```

## Mandatory Agent Rules

1. **Enforce Upstream Test Strategy Prerequisite:** Agents MUST ensure `<output-dir>/test-strategy.md` exists and passes validation before generating `<output-dir>/test-concept.md`.
2. **Delegate Project Analysis & Synthesis to `specyard-istqb-test-concept`:** Agents MUST run `specyard-istqb-test-concept` in `--dry-run` mode first to extract the concrete project's active Test Basis (`briefs/`, `blueprints/`, repositories, and existing test suites) before passing `--confirm`.
3. **Include All Seven Normative ISTQB / ISO-29119-3 H2 Sections:** `test-concept.md` MUST contain `## Test Basis and Test Items`, `## In-Scope and Out-of-Scope Features`, `## Risk-Based Test Prioritization`, `## Test Design Techniques and Coverage Rules`, `## Test Data and Test Environment Concept`, `## Suspension, Resumption, and Sign-Off Criteria`, and `## Requirement-to-Test Traceability Matrix`.
4. **Maintain Zero Placeholders:** `test-concept.md` MUST NOT contain `TBD`, `TODO`, `FIXME`, or `Lorem ipsum` markers.

## DO and DON'T Examples

### DO: Generate Traceable Test Concept From Concrete Active Briefs via `specyard-istqb-test-concept`

```bash
node .agents/skills/specyard-istqb-test-concept/scripts/generate-test-concept.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"
```

### DON'T: List Fictional Features Unconnected to the Project's Test Basis

```markdown
## Requirement-to-Test Traceability Matrix
| Requirement | Test Suite |
| :--- | :--- |
| REQ-001: Login Page | TBD |
```
