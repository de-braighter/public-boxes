---
description: "Human operator, permissions, and blast-radius manual for the specyard-istqb-test-manual skill."
---

# `specyard-istqb-test-manual` — Human Operator and Audit Manual

Generates and validates an operational English **ISTQB Test Manual** covering environment setup, runnable test/E2E commands, exploratory SBTM charters, defect triage, and release sign-off across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-istqb-test-manual/SKILL.md` | Slash command `/specyard-istqb-test-manual` or *"Create the operational ISTQB Test Manual"* |
| **Antigravity** | `.agents/skills/specyard-istqb-test-manual/SKILL.md` | Natural request *"Generate our project's ISTQB Test Manual runbook"* |
| **Codex** | `.agents/skills/specyard-istqb-test-manual/SKILL.md` | Natural request *"Run specyard-istqb-test-manual for this repository"* |

## Prerequisites and Permissions

- **Upstream Test Concept:** Requires `<output-dir>/test-concept.md` inside `--project-dir`.
- **Filesystem Access:** Read-only in `--dry-run` mode; writes `<output-dir>/test-manual.md` in `--confirm` mode (zero network or child-process execution).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — checks `test-concept.md` prerequisite and extracts `package.json` scripts, E2E suites, and CI workflows | Safe to execute automatically |
| `--confirm` | Writes `<output-dir>/test-manual.md` inside `--project-dir` | Enforces `--project-dir` path containment and blocks `TBD`/`TODO` placeholders |

## Usage Examples

```bash
# 1. Read-only operational command & workflow preview
node .agents/skills/specyard-istqb-test-manual/scripts/generate-test-manual.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"

# 2. Confirmed write of docs/testing/test-manual.md
node .agents/skills/specyard-istqb-test-manual/scripts/generate-test-manual.mjs \
  --confirm \
  --project-dir "." \
  --output-dir "docs/testing"
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/specyard-istqb-test-manual.test.mjs` verifies `test-concept.md` prerequisite enforcement, script/E2E extraction, placeholder rejection, and `--dry-run` vs. `--confirm`.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive and negative routing prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/specyard-istqb-test-manual.scenario.mjs` executes end-to-end Test Manual synthesis in a temporary project sandbox.
