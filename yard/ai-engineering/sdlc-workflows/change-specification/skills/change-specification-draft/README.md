---
description: "Human operator, permissions, and blast-radius manual for the change-specification-draft skill."
---

# `change-specification-draft` — Human Operator and Audit Manual

Writes one draft of a change specification below `docs/specs/`. It never approves one.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/change-specification-draft/SKILL.md` | `/change-specification-draft` or *"Write the specification for SHOP-123"* |
| **Antigravity / Codex** | `.agents/skills/change-specification-draft/SKILL.md` | *"Write the specification for SHOP-123"* |
| **OpenCode** | `.opencode/commands/change-specification-draft.md` | `/change-specification-draft` |

## Prerequisites and Permissions

- **Filesystem:** reads one JSON file and writes one new file in `docs/specs/`.
- **Runtime:** Node.js `>= 22.18`. The script opens no network connection and starts no process.

## Blast Radius and Safety Gates

| Execution Mode | Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run`, or no mode | None; prints path and text | Safe at any time |
| `--confirm` | Creates one file with `status: draft` | Refuses an issue that already has a specification |

## Usage Examples

```bash
node .agents/skills/change-specification-draft/scripts/write-specification.mjs --input /tmp/draft.json --dry-run
node .agents/skills/change-specification-draft/scripts/write-specification.mjs --input /tmp/draft.json --confirm
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** numbering, status, refused input and file names.
- **Tier 2 (Static Dual-Doc AST Linter):** validated by `specyard validate`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` tells specifications from Design Notes, fixes and pull requests.
- **Tier 4 (Sandbox Scenarios):** preview, creation and the refusal of a second file in a temporary folder.
