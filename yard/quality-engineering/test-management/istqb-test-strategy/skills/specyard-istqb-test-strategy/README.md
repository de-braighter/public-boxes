---
description: "Human operator, permissions, and blast-radius manual for the specyard-istqb-test-strategy skill."
---

# `specyard-istqb-test-strategy` — Human Operator and Audit Manual

Analyzes concrete project specifications, test suites, and CI workflows to generate and verify a placeholder-free English **ISTQB Test Strategy** across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-istqb-test-strategy/SKILL.md` | Slash command `/specyard-istqb-test-strategy` or *"Create an ISTQB Test Strategy for this project"* |
| **Antigravity** | `.agents/skills/specyard-istqb-test-strategy/SKILL.md` | Natural request *"Generate our project's ISTQB Test Strategy"* |
| **Codex** | `.agents/skills/specyard-istqb-test-strategy/SKILL.md` | Natural request *"Run specyard-istqb-test-strategy for this repository"* |

## Prerequisites and Permissions

- **Project Workspace:** Target project directory inside the local filesystem.
- **Filesystem Access:** Read-only inspection in `--dry-run` mode; writes `<output-dir>/test-strategy.md` in `--confirm` mode (zero network or child-process calls).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — profiles stack, briefs, unit/E2E suites, and workflows and validates H2 & placeholder rules | Safe to run automatically at any time |
| `--confirm` | Writes `<output-dir>/test-strategy.md` inside `--project-dir` | Enforces `--project-dir` path containment and blocks `TBD`/`TODO` tokens |

## Usage Examples

```bash
# 1. Read-only project profile & risk preview
node .agents/skills/specyard-istqb-test-strategy/scripts/generate-test-strategy.mjs \
  --dry-run \
  --project-dir "." \
  --output-dir "docs/testing"

# 2. Confirmed write of docs/testing/test-strategy.md
node .agents/skills/specyard-istqb-test-strategy/scripts/generate-test-strategy.mjs \
  --confirm \
  --project-dir "." \
  --output-dir "docs/testing"
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/specyard-istqb-test-strategy.test.mjs` verifies project profiling, path containment, placeholder rejection, `--dry-run` non-mutation, and `--confirm` output.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive and negative routing prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/specyard-istqb-test-strategy.scenario.mjs` executes end-to-end strategy generation in a disposable project sandbox.
