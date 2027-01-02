---
id: concept-istqb-test-manual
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
  Produces an operational English ISTQB Test Manual covering environment setup,
  suite execution commands, exploratory charters, defect triage, and sign-off.
tags:
  - quality-engineering
  - test-management
  - istqb
  - test-manual
  - runbook
  - defect-triage
  - skills
category: test-manual
parameters:
  output-dir:
    type: string
    default: "docs/testing"
    description: "Repository-relative directory housing ISTQB test management documents."
when_to_use:
  - "Concrete software projects equipping developers, testers, and release leads with an actionable operational Test Manual derived from an active ISTQB Test Concept"
when_not_to_use:
  - "Projects without an active ISTQB Test Concept (adopt concept-istqb-test-concept first)"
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
    - concept-istqb-test-concept
    - concept-portable-agent-skills
  conflicts_with: []
---

# ISTQB Operational Test Manual and Execution Handbook

This product box governs the creation and maintenance of a project-specific English **ISTQB Operational Test Manual** (`docs/testing/test-manual.md`), bundling a starter template ([files/test-manual.template.md](./files/test-manual.template.md)) and the `specyard-istqb-test-manual` companion skill. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Gives humans and agents exact runnable commands for preflight checks, unit/coverage runs, single/parallel E2E containers, exploratory charters, and defect triage | Commands must stay synchronized with `package.json` scripts and `.github/workflows/` |
| Bundled `specyard-istqb-test-manual` skill extracts real repository scripts and workflows automatically | Requires upstream `test-strategy.md` and `test-concept.md` to exist first |

## Structural Datasheet

```mermaid
flowchart LR
  Concept["docs/testing/test-concept.md"] --> Skill["specyard-istqb-test-manual (--dry-run -> --confirm)"]
  Scripts["package.json Scripts + .github/workflows/ + e2e/"] --> Skill
  Skill --> Manual["docs/testing/test-manual.md (Operational Execution & Triage Manual)"]
```

```text
docs/testing/
  test-strategy.md    # Upstream policy
  test-concept.md     # Upstream plan & traceability
  test-manual.md      # Hands-on execution, exploratory charter & defect triage manual
```

## Mandatory Agent Rules

1. **Enforce Upstream Test Concept Prerequisite:** Agents MUST verify `<output-dir>/test-concept.md` exists before generating or updating `<output-dir>/test-manual.md`.
2. **Delegate Operational Extraction to `specyard-istqb-test-manual`:** Agents MUST run `specyard-istqb-test-manual` in `--dry-run` mode first to extract exact `package.json` scripts, Node/Docker prerequisites, and CI workflow names before passing `--confirm`.
3. **Include All Five Normative ISTQB Operational H2 Sections:** `test-manual.md` MUST contain `## Environment Setup and Preflight Verification`, `## Automated Test Execution Runbook`, `## Exploratory and Session-Based Testing Protocol`, `## Defect Reporting and Triage Procedure`, and `## Release Readiness and Sign-Off Checklist`.
4. **Maintain Zero Placeholders:** `test-manual.md` MUST NOT contain `TBD`, `TODO`, `FIXME`, or `Lorem ipsum` markers.

## DO and DON'T Examples

### DO: Synthesize Operational Runbook From Real Repository Scripts via `specyard-istqb-test-manual`

```bash
node .agents/skills/specyard-istqb-test-manual/scripts/generate-test-manual.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"
```

### DON'T: Document Non-Existent Commands or Unresolved `TODO` Steps

```markdown
## Automated Test Execution Runbook
- Run `npm run magic-tests` (TODO: check actual script name)
```
