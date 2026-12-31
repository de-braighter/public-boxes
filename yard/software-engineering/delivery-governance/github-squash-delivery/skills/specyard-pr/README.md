---
description: "Human operator, permissions, and blast-radius manual for the specyard-pr skill."
---

# `specyard-pr` — Human Operator and Audit Manual

Automates governed SpecYard pull-request creation across Antigravity, Claude Code, and Codex with single-PR unified delivery (plus optional `--strict-phases`), checkbox-free squash rationale bodies, and exact `AI-*` provenance trailers.

## Table of Contents

- [Platform Invocation](#platform-invocation)
- [Prerequisites and Permissions](#prerequisites-and-permissions)
- [Blast Radius and Safety Gates](#blast-radius-and-safety-gates)
- [Usage Examples](#usage-examples)
- [Verification Coverage](#verification-coverage)

## Platform Invocation

| Agent Platform | Compiled Path | Invocation |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/specyard-pr/SKILL.md` | Slash command `/specyard-pr` or natural request *"Prepare and open the SpecYard PR"* |
| **Antigravity** | `.agents/skills/specyard-pr/SKILL.md` | Natural request *"Open a governed SpecYard PR for this branch"* |
| **Codex** | `.agents/skills/specyard-pr/SKILL.md` | Natural request *"Run specyard-pr to open this phase PR"* |

## Prerequisites and Permissions

- **Git & Branch State:** Active feature branch off `origin/main` (`main` pushes are blocked).
- **GitHub CLI (`gh`):** Authenticated session with `repo` / pull-request write access on the target repository (`GITHUB_TOKEN` overrides are cleared automatically when empty/invalid keyring routing is configured).
- **Node.js Runtime:** Node.js `>= 22.18` using built-in `node:*` modules only (zero external runtime packages).

## Blast Radius and Safety Gates

| Execution Mode | Local / Remote Side Effects | Safety Gate |
| :--- | :--- | :--- |
| `--dry-run` | **Read-only** — reads `git diff`, optional `transcript.jsonl`, and outputs JSON validation preview | Safe to run automatically at any time |
| `--create` | Writes temporary UTF-8 file in `os.tmpdir()`, pushes current feature branch if needed, and creates a GitHub PR via `gh pr create --body-file` | Aborts before `git push` or `gh pr create` if phase isolation, Conventional title, checkbox check, or `AI-*` trailer validation fails |
| `--edit <pr>` | Updates an existing open PR's title and body via `gh pr edit --body-file` | Never merges or modifies `main` |

## Usage Examples

```bash
# 1. Non-mutating dry-run inspection with deterministic JSONL token measurement
node .agents/skills/specyard-pr/scripts/prepare-pr.mjs \
  --dry-run \
  --base origin/main \
  --title "docs(brief): add Brief 05 for release automation" \
  --why "Defines deterministic npm and GitHub release gates." \
  --changes "- Added briefs/05-release-automation.md and recompiled AGENTS.md." \
  --agent Antigravity \
  --model gemini-4-carbon-medium \
  --effort medium \
  --transcript "/path/to/transcript.jsonl" \
  --since-step 800

# 2. Purely human PR preparation
node .agents/skills/specyard-pr/scripts/prepare-pr.mjs \
  --create \
  --base origin/main \
  --title "docs(brief): clarify team size constraint" \
  --why "Aligns minimum team size threshold with university benchmark study." \
  --changes "- Updated briefs/01-specyard-v1-brief.md." \
  --human
```

## Verification Coverage

- **Tier 1 (Script Unit Tests):** `evals/prepare-pr.test.mjs` verifies phase classification, JSONL token summation, `unavailable` fallback, `AI-Agent: none`, checkbox rejection, and backtick preservation.
- **Tier 2 (Static Dual-Doc AST Linter):** Enforced by `specyard validate` across `SKILL.md` and `README.md`.
- **Tier 3 (Trigger Suite):** `evals/triggers.yaml` defines disjoint positive and near-miss negative routing prompts.
- **Tier 4 (Sandbox Scenarios):** `evals/scenarios/prepare-pr.scenario.mjs` verifies happy-path dry-run payload assembly and mixed-phase abort inside a disposable Git repository.
