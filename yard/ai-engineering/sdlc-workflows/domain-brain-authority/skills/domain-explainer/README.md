---
description: "Human operator, permissions, and blast-radius manual for the read-only domain-explainer skill."
---

# `domain-explainer` — Human Operator and Audit Manual

Indexes and searches a single-repo (`docs/brain/`) or poly-repo (`specs/*-brain/`) Domain Brain in read-only mode so coding agents and analysts ground domain assertions in cited sources and report gaps explicitly.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/domain-explainer/SKILL.md` | Slash command `/domain-explainer` or natural request *"Explain which upstream feeds badge punches"* |
| **Antigravity / Codex** | `.agents/skills/domain-explainer/SKILL.md` | Natural request *"Look up punch categorization in the Domain Brain"* |
| **OpenCode** | `.opencode/commands/domain-explainer.md` | Command `/domain-explainer` |

## Prerequisites and Permissions

- **Filesystem Scope:** Read-only access to Markdown files inside the configured Domain Brain directory.
- **Runtime:** Node.js `>= 22.18` built-in `node:fs/promises` and `node:path` modules only.

## Blast Radius and Safety Gates

| Execution Mode | Side Effects | Safety Gate |
| :--- | :--- | :--- |
| Brain Search & Citation | **Read-only** — scans Markdown headings and paragraphs and outputs JSON citation hits | Never writes or restructures BA-owned Domain Brain files |

## Usage Examples

```bash
node .agents/skills/domain-explainer/scripts/search-domain-brain.mjs \
  --dir docs/brain \
  --query "badge punch"
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/search-domain-brain.test.mjs` verifies heading-scoped keyword matching and citation anchor extraction.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` tests domain lookup prompts against code-editing and PR-merging prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/search-domain-brain.scenario.mjs` verifies end-to-end search and empty-hit Brain gap detection in a temporary workspace.
