---
description: "Human operator, permissions, and blast-radius manual for the design-note-draft skill."
---

# `design-note-draft` — Human Operator and Audit Manual

Allocates sequential `DN-NNNN` identifiers, scaffolds structured Markdown Design Notes under `docs/design-notes/`, and updates `DN-0000-index.md` deterministically across Antigravity, Claude Code, Codex, and OpenCode.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/design-note-draft/SKILL.md` | Slash command `/design-note-draft` or natural request *"Draft a Design Note for this schema change"* |
| **Antigravity / Codex** | `.agents/skills/design-note-draft/SKILL.md` | Natural request *"Scaffold the next DN-NNNN Design Note"* |
| **OpenCode** | `.opencode/commands/design-note-draft.md` | Command `/design-note-draft` |

## Prerequisites and Permissions

- **Filesystem Scope:** Read/write access restricted strictly to the target `docs/design-notes/` directory inside the workspace.
- **Runtime:** Node.js `>= 22.18` built-in `node:fs/promises` and `node:path` modules only (zero network or subprocess calls).

## Blast Radius and Safety Gates

| Execution Mode | Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — scans existing `DN-NNNN-*.md` files and returns the planned filename and Markdown preview as JSON | Safe to invoke automatically at any time |
| `--confirm` | Creates `DN-0000-index.md` (if absent), writes `DN-NNNN-<slug>.md`, and appends one row to `DN-0000-index.md` | Refuses path traversal slugs or overwriting an existing Design Note file |

## Usage Examples

```bash
# 1. Read-only dry-run preview
node .agents/skills/design-note-draft/scripts/scaffold-design-note.mjs \
  --dry-run \
  --dir docs/design-notes \
  --slug outbox-event-relay \
  --title "Transactional Outbox Event Relay" \
  --summary "Guarantees at-least-once Kafka event delivery from PostgreSQL transactions."

# 2. Confirmed write
node .agents/skills/design-note-draft/scripts/scaffold-design-note.mjs \
  --confirm \
  --dir docs/design-notes \
  --slug outbox-event-relay \
  --title "Transactional Outbox Event Relay" \
  --summary "Guarantees at-least-once Kafka event delivery from PostgreSQL transactions."
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/scaffold-design-note.test.mjs` verifies sequential `DN-NNNN` numbering, kebab-slug validation, and dry-run purity.
- **Tier 2 (Static Dual-Doc AST Linter):** Validated by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` tests positive Design Note prompts against near-miss PR/code prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/scaffold-design-note.scenario.mjs` verifies end-to-end creation and `DN-0000-index.md` registration in a temporary workspace.
