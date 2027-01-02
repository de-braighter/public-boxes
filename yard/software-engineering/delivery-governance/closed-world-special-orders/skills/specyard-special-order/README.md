---
description: "Human operator, permissions, and blast-radius manual for the specyard-special-order skill."
---

# `specyard-special-order` — Human Operator and Audit Manual

Automates `status: draft` Special-Order Product Box proposals (`datasheet.md` + `brochure.md`) inside `yard/<sector>/<shop>/<slug>/` across Antigravity, Claude Code, and Codex whenever a closed-world catalog gap is discovered.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path |
| :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-special-order/SKILL.md` |
| **Antigravity / Codex** | `.agents/skills/specyard-special-order/SKILL.md` |

## Prerequisites and Permissions

- **Filesystem Scope:** Read-only in `--dry-run`; creates `yard/<sector>/<shop>/<slug>/datasheet.md` and `brochure.md` in `--confirm` mode (refuses to overwrite existing Product Boxes or escape `--yard-dir`).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | Zero filesystem writes | Validates composite `<sector>/<shop>`, `kebab-case` slug, and shop existence |
| `--confirm` | Writes `datasheet.md` and `brochure.md` with `status: draft` | Refuses `status: active`, path traversal, or overwriting existing boxes |

## Usage Examples

```bash
node .agents/skills/specyard-special-order/scripts/run-specyard-special-order.mjs \
  --dry-run \
  --yard-dir "./yard" \
  --sector "software-engineering" \
  --shop "delivery-governance" \
  --slug "canary-rollout-gates" \
  --type "concept" \
  --title "Progressive Canary Rollout Gates" \
  --rationale "Standardizes error-budget health checks during progressive service rollouts."
```

## Verification Coverage

- Verified across Tiers 1–4 under `evals/specyard-special-order.test.mjs`, `evals/triggers.yaml`, and `evals/scenarios/specyard-special-order.scenario.mjs`.
