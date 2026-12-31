---
description: "Human operator, permissions, and blast-radius manual for the specyard-skill-init skill."
---

# `specyard-skill-init` — Human Operator and Audit Manual

Bootstraps a complete, Yardmaster-compliant cross-agent skill package (`SKILL.md`, `README.md`, `scripts/`, and four-tier `evals/`) inside any SpecYard Product Box across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-skill-init/SKILL.md` | Slash command `/specyard-skill-init` or natural request *"Scaffold a new governed skill in this Product Box"* |
| **Antigravity** | `.agents/skills/specyard-skill-init/SKILL.md` | Natural request *"Initialize a new four-tier skill inside yard/..."* |
| **Codex** | `.agents/skills/specyard-skill-init/SKILL.md` | Natural request *"Run specyard-skill-init to bootstrap a new Yard skill"* |

## Prerequisites and Permissions

- **Target Product Box:** Must point to an existing Product Box directory inside the workspace containing `datasheet.md`.
- **Filesystem Access:** Local workspace read access in `--dry-run` mode; local directory creation under `<box-dir>/skills/<skill-name>/` in `--confirm` mode (zero network or subprocess calls).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — verifies path containment, `datasheet.md` presence, skill name grammar, and third-person description | Safe to execute automatically at any time |
| `--confirm` | Creates `<box-dir>/skills/<skill-name>/` with 6 starter files (`SKILL.md`, `README.md`, `scripts/`, `evals/`) | Rejects path traversal outside workspace root and refuses to overwrite any existing skill directory |

## Usage Examples

```bash
# 1. Non-mutating dry-run preview
node .agents/skills/specyard-skill-init/scripts/init-skill.mjs \
  --dry-run \
  --box-dir "yard/software-engineering/delivery-governance/github-squash-delivery" \
  --skill "release-changelog" \
  --description "Generates deterministic release notes from git trailers. Use when drafting a tagged release; not for opening PRs."

# 2. Confirmed scaffolding followed by four-tier receipt stamping
node .agents/skills/specyard-skill-init/scripts/init-skill.mjs \
  --confirm \
  --box-dir "yard/software-engineering/delivery-governance/github-squash-delivery" \
  --skill "release-changelog" \
  --description "Generates deterministic release notes from git trailers. Use when drafting a tagged release; not for opening PRs."
npm run eval-skill
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/init-skill.test.mjs` verifies kebab-case naming, third-person description checks, workspace path containment, `--dry-run` non-mutation, `--confirm` six-file creation, and overwrite refusal.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive and near-miss negative routing prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/init-skill.scenario.mjs` verifies traversal/overwrite safety aborts and executes the generated skill's own Tier-1 test suite inside a disposable workspace.
