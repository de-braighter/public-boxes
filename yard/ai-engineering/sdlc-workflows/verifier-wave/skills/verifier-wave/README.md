---
description: "Human operator, permissions, and blast-radius manual for the read-only verifier-wave skill."
---

# `verifier-wave` — Human Operator and Audit Manual

Orchestrates four parallel, read-only pre-PR verification subagents (`build-test`, `reviewer`, `architecture`, `quality`) and aggregates their JSON findings into a deterministic `PASS` or `BLOCK` report.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/verifier-wave/SKILL.md` | Slash command `/verifier-wave` or natural request *"Run the verifier wave on this branch"* |
| **Antigravity / Codex** | `.agents/skills/verifier-wave/SKILL.md` | Natural request *"Run verifier-wave against origin/main"* |
| **OpenCode** | `.opencode/commands/verifier-wave.md` | Command `/verifier-wave` |

## Prerequisites and Permissions

- **Git Access:** Read-only `git diff` access on the target repository.
- **Runtime:** Node.js `>= 22.18` built-in `node:fs/promises` and `node:path` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Side Effects | Safety Gate |
| :--- | :--- | :--- |
| Wave Execution & Aggregation | **Read-only** — inspects branch diffs, runs non-mutating test commands, and formats the consolidated verdict | Subagents are strictly read-only and never commit, push, or alter source files |

## Usage Examples

```bash
node .agents/skills/verifier-wave/scripts/aggregate-verdicts.mjs \
  --input /tmp/gate-verdicts.json \
  --repo acme-service \
  --branch feat/outbox-relay
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/aggregate-verdicts.test.mjs` verifies `PASS`, `BLOCK`, and `INCONCLUSIVE` verdict math and missing-gate detection.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` tests pre-PR review wave prompts against unrelated authoring prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/aggregate-verdicts.scenario.mjs` verifies file-based JSON verdict aggregation in a temporary workspace.
