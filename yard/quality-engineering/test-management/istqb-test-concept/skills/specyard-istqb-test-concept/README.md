---
description: "Human operator, permissions, and blast-radius manual for the specyard-istqb-test-concept skill."
---

# `specyard-istqb-test-concept` — Human Operator and Audit Manual

Synthesizes and validates a concrete English **ISTQB / ISO/IEC/IEEE 29119-3 Test Concept** and Requirement-to-Test Traceability Matrix from a project's active specifications across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-istqb-test-concept/SKILL.md` | Slash command `/specyard-istqb-test-concept` or *"Generate the ISTQB Test Concept and traceability matrix"* |
| **Antigravity** | `.agents/skills/specyard-istqb-test-concept/SKILL.md` | Natural request *"Create our project's ISTQB Test Concept"* |
| **Codex** | `.agents/skills/specyard-istqb-test-concept/SKILL.md` | Natural request *"Run specyard-istqb-test-concept for this workspace"* |

## Prerequisites and Permissions

- **Upstream Strategy:** Requires `<output-dir>/test-strategy.md` inside `--project-dir`.
- **Filesystem Access:** Read-only in `--dry-run` mode; writes `<output-dir>/test-concept.md` in `--confirm` mode (zero network or child-process calls).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — checks upstream `test-strategy.md` and extracts active briefs, blueprints, and suites | Safe to execute automatically |
| `--confirm` | Writes `<output-dir>/test-concept.md` inside `--project-dir` | Rejects missing `test-strategy.md`, path traversal, and `TBD`/`TODO` placeholders |

## Usage Examples

```bash
# 1. Read-only Test Basis & traceability preview
node .agents/skills/specyard-istqb-test-concept/scripts/generate-test-concept.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"

# 2. Confirmed write of docs/testing/test-concept.md
node .agents/skills/specyard-istqb-test-concept/scripts/generate-test-concept.mjs \
  --confirm \
  --project-dir "." \
  --output-dir "docs/testing"
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/specyard-istqb-test-concept.test.mjs` verifies `test-strategy.md` prerequisite enforcement, brief traceability extraction, placeholder rejection, and `--dry-run` vs. `--confirm`.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive and negative routing prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/specyard-istqb-test-concept.scenario.mjs` executes end-to-end Test Concept synthesis in a temporary project sandbox.
