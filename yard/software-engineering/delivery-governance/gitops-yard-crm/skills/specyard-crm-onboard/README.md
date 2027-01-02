---
description: "Human operator, permissions, and blast-radius manual for the specyard-crm-onboard skill."
---

# `specyard-crm-onboard` — Human Operator and Audit Manual

Automates customer onboarding and project/repository `assortment-policy` curation inside a two-zone GitOps **Yard CRM** (`yard-crm`) repository across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-crm-onboard/SKILL.md` | Slash command `/specyard-crm-onboard` or natural request *"Onboard checkout-service into specyard-crm with allowed shops..."* |
| **Antigravity** | `.agents/skills/specyard-crm-onboard/SKILL.md` | Natural request *"Onboard this customer project into the GitOps Yard CRM"* |
| **Codex** | `.agents/skills/specyard-crm-onboard/SKILL.md` | Natural request *"Run specyard-crm-onboard to curate customer assortment"* |

## Prerequisites and Permissions

- **Target CRM Checkout:** Local directory containing `crm.yaml` (`version: 1`) and `.github/CODEOWNERS` with `/approvals/**` locked to dedicated governance teams.
- **Filesystem Access:** Read-only in `--dry-run` mode; writes a single file `customers/<customer_id>.yaml` inside `--crm-dir` in `--confirm` mode (zero network or child-process execution).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — checks `crm.yaml`, `.github/CODEOWNERS`, identifier grammar, and receipt-vs-assortment consistency | Safe to run automatically before every onboarding |
| `--confirm` | Writes `customers/<customer_id>.yaml` inside `--crm-dir` | Enforces `customers/` path containment and never touches `approvals/**` or `crm.yaml` |

## Usage Examples

```bash
# 1. Read-only dry-run preview with curated shop allowlist
node .agents/skills/specyard-crm-onboard/scripts/onboard-customer.mjs \
  --dry-run \
  --crm-dir "../specyard-crm" \
  --customer "checkout-service" \
  --workbench "checkout-service" \
  --owner-team "@de-braighter/pilot" \
  --contact "checkout@example.com" \
  --repo "checkout-api" \
  --stack "typescript-node" \
  --allow-shops "software-engineering/application-architecture,software-engineering/typescript-coding"

# 2. Confirmed write after human review
node .agents/skills/specyard-crm-onboard/scripts/onboard-customer.mjs \
  --confirm \
  --crm-dir "../specyard-crm" \
  --customer "checkout-service" \
  --workbench "checkout-service" \
  --owner-team "@de-braighter/pilot" \
  --contact "checkout@example.com" \
  --repo "checkout-api" \
  --stack "typescript-node" \
  --allow-shops "software-engineering/application-architecture,software-engineering/typescript-coding"
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/specyard-crm-onboard.test.mjs` verifies `CODEOWNERS` lock enforcement, `@org/team` and `<sector>/<shop>` grammar, assortment-receipt conflict rejection, `--dry-run` zero mutation, and `--confirm` YAML output.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive onboarding/assortment prompts and near-miss negative prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/specyard-crm-onboard.scenario.mjs` executes end-to-end onboarding in a temporary GitOps CRM sandbox.
