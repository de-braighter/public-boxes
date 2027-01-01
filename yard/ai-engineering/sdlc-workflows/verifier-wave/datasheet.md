---
id: concept-verifier-wave
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "**/*"
summary: >-
  Dispatches four parallel read-only verifier subagents (build-test, reviewer,
  architecture, quality) against a branch diff and aggregates a PASS or BLOCK
  merge-gate verdict.
tags:
  - verifier-wave
  - code-review
  - subagents
  - merge-gate
  - sdlc
category: verification-gates
when_to_use:
  - "Pre-pull-request verification where independent read-only subagents audit build/tests, defect risks, hexagonal boundaries, and readability in parallel"
  - "Single-repo and poly-repo workbenches separating implementation context from adversarial review rubrics"
when_not_to_use:
  - "Purely mechanical formatting checks already covered by a deterministic linter or compiler flag"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-portable-agent-skills
  conflicts_with: []
---

# Parallel Read-Only Verifier Wave (`build-test`, `reviewer`, `architecture`, `quality`)

This Product Box packages a **fan-in pre-PR merge gate**: one orchestrating skill (`verifier-wave`) dispatches four read-only subagent rubrics in parallel against a branch diff (`git diff <base>...<branch>`) and aggregates their structured JSON verdicts into a deterministic `PASS` or `BLOCK` report.

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Fresh read-only subagent contexts catch blind spots missed by the authoring session | Consumes four parallel subagent invocations per pre-PR wave run |
| Single fan-in skill prevents boilerplate 1:1 wrapper skills and partial gate skipping | `build-test` gate may report `INCONCLUSIVE` inside offline sandboxes lacking toolchains |
| Deterministic `aggregate-verdicts.mjs` computes `PASS \| BLOCK` without hallucinated summaries | Semantic defect judgments still complement rather than replace deterministic CI |

## Structural Datasheet

```mermaid
flowchart LR
  Diff["Branch Diff (base...branch)"] --> FanOut["verifier-wave Fan-In Orchestrator"]
  FanOut --> BuildTest["verifier-build-test (Read-Only)"]
  FanOut --> Reviewer["verifier-reviewer (Adversarial Defects)"]
  FanOut --> Arch["verifier-architecture (Boundaries & DN)"]
  FanOut --> Quality["verifier-quality (Readability & Tests)"]
  BuildTest --> Aggregate["aggregate-verdicts.mjs -> PASS | BLOCK"]
  Reviewer --> Aggregate
  Arch --> Aggregate
  Quality --> Aggregate
```

```text
.claude/agents/ (or .agents/agents/, .opencode/agents/, .github/agents/)
  verifier-build-test.md
  verifier-reviewer.md
  verifier-architecture.md
  verifier-quality.md
.agents/skills/verifier-wave/ (and .claude/skills/verifier-wave/)
  SKILL.md
  scripts/aggregate-verdicts.mjs
```

## Mandatory Agent Rules

1. **Dispatch All Four Gates Together:** When running `verifier-wave`, agents MUST dispatch `verifier-build-test`, `verifier-reviewer`, `verifier-architecture`, and `verifier-quality` in parallel against the same `base...branch` diff rather than cherry-picking a single gate.
2. **Enforce Strictly Read-Only Gate Execution:** Verifier subagents MUST NOT edit source files, stage commits, or mutate repository state; their sole output is the structured JSON gate verdict (`gate`, `status`, `findings`).
3. **Aggregate Deterministically:** Agents MUST pass the four gate JSON payloads through `aggregate-verdicts.mjs` — any `BLOCK` status or `BLOCK` finding yields an overall `BLOCK` wave verdict, while `INCONCLUSIVE` is annotated transparently without silently masking coverage gaps.
4. **Resolve `BLOCK` Findings Before Opening or Merging PRs:** Authors MUST address concrete `file:line` `BLOCK` defects and re-run the wave before requesting merge sign-off.

## DO and DON'T Examples

### DO: Concrete `file:line` Verdict JSON From Each Read-Only Gate

```json
{
  "gate": "architecture",
  "status": "BLOCK",
  "findings": [
    {
      "severity": "BLOCK",
      "file": "src/modules/orders/domain/service/place-order.ts",
      "line": 14,
      "note": "Domain service imports PostgreSQL driver 'pg' directly instead of an OutPort."
    }
  ]
}
```

### DON'T: Edit Files Inside a Verifier Gate or Return Free-Form Prose Only

```text
I noticed a boundary issue in place-order.ts so I went ahead and refactored the file during review.
```
