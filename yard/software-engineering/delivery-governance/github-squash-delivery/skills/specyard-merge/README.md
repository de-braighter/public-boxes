---
description: "Human operator, permissions, and blast-radius manual for the specyard-merge skill."
---

# `specyard-merge` — Human Operator and Audit Manual

Automates preflight verification, backtick-safe GitHub squash merging, feature-branch cleanup, and local `main` synchronization across Antigravity, Claude Code, and Codex.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-merge/SKILL.md` | Slash command `/specyard-merge` or replying `merge` on an open PR |
| **Antigravity** | `.agents/skills/specyard-merge/SKILL.md` | Replying `merge` or *"Run specyard-merge on PR #6"* |
| **Codex** | `.agents/skills/specyard-merge/SKILL.md` | Replying `merge` or *"Squash-merge PR #6 with specyard-merge"* |

## Prerequisites and Permissions

- **Branch Ruleset Compliance:** Open GitHub PR targeting protected `main` with passing `yardmaster` status check, resolved review threads, and up-to-date base branch (`mergeStateStatus: CLEAN`).
- **GitHub CLI (`gh`):** Authenticated account with merge permission on the repository.
- **Local Working Tree:** Clean local working tree so switching to `main` and running `git pull --ff-only` cannot overwrite uncommitted edits.

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` *(default without `--confirm`)* | **Read-only** — queries `gh pr view` and validates checks, `CLEAN` merge state, title, rationale body, and `AI-*` trailers | Runs safely without mutating Git or GitHub |
| `--confirm` | Squash-merges PR into remote `main` using a temporary UTF-8 `--body-file` (preserving all Markdown backticks), deletes remote/local feature branch, checks out `main`, and pulls `--ff-only` | **Mandatory Human Confirmation Gate** + hard programmatic abort if any check is pending/failing, branch is behind `main`, or trailers/checkboxes violate SpecYard rules |

## Usage Examples

```bash
# 1. Read-only preflight audit (default when --confirm is omitted)
node .agents/skills/specyard-merge/scripts/squash-merge.mjs --pr 6 --dry-run

# 2. Execute governed squash merge after explicit human confirmation
node .agents/skills/specyard-merge/scripts/squash-merge.mjs --pr 6 --confirm
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/squash-merge.test.mjs` verifies preflight pass/fail rules for `yardmaster` check conclusions, `BEHIND`/`BLOCKED` merge states, draft PRs, checkbox noise, and guessed `AI-Tokens`.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` (including mandatory `## Confirmation Gate`) and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` tests positive merge prompts against near-miss git/data merge prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/squash-merge.scenario.mjs` executes both a failing-check abort and a mocked `gh` squash-merge + local `main` sync verifying intact Markdown backticks.
