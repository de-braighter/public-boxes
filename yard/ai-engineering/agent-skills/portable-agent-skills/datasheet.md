---
id: concept-portable-agent-skills
type: concept
status: active
version: "1.2.1"
releases:
  - { version: "1.2.1", from_version: "1.2.0", policy: optional, tier: no-op }
  - { version: "1.2.0", from_version: "1.1.0", policy: optional, tier: no-op }
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "yard/**/skills/**"
summary: >-
  Defines dual-audience skill documentation (SKILL.md + README.md), thin-prose
  fat-script portability, zero-bloat compilation, and four-tier verification.
tags:
  - skills
  - ai-engineering
  - documentation
  - evaluation
  - portability
category: skill-engineering
when_to_use:
  - "Whenever a Yard Product Box bundles on-demand multi-step workflows for Antigravity, Claude Code, and Codex"
  - "When procedural tasks require deterministic helper scripts, human blast-radius docs, and release-gated evaluations"
when_not_to_use:
  - "Always-on coding or architectural constraints that lack a multi-step procedural workflow"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Portable Cross-Agent Skills With Dual Docs and Four-Tier Verification

This mandatory product box governs how every `skills/{skill-name}/` package in the Yard is authored, documented for both AI runtimes and human operators, compiled without prompt bloat, and verified across four tiers. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Separates lean `SKILL.md` (`<= 150` lines) from rich human `README.md` without runtime token bloat | Requires maintaining both runtime instructions and human operator docs per skill |
| Moves fragile regex, diff, and shell-quoting work into unit-tested `scripts/*.mjs` helpers | Helper scripts must support portable Node.js execution and `--dry-run` inspection; machines and CI need Node.js 22.18 or later in every stack |
| Checksummed `evals/receipt.json` proves sandbox scenario outcomes without LLM keys in CI | Bumping or editing a skill requires running `specyard eval-skill` before commit |

## Structural Datasheet

```mermaid
flowchart LR
  Author["Skill Author"] --> Eval["specyard eval-skill (Tiers 1 & 4 -> receipt.json)"]
  Eval --> CI["specyard validate (Tiers 2, 3 & SHA-256 Receipt Check)"]
  CI --> Compile["specyard compile (SKILL.md + scripts/ + references/ -> .agents/ & .claude/)"]
```

```text
skills/{skill-name}/
  SKILL.md                  # Compiled: lean AI runtime instructions (<= 150 lines)
  README.md                 # Yard-only: human invocation, permissions, blast radius & examples
  scripts/*.mjs             # Compiled: portable deterministic helpers with --dry-run
  references/*.md           # Compiled (optional): progressive-disclosure reference tables
  evals/                    # Yard-only: never copied into agent runtime directories
    scripts.test.mjs        # Tier 1: Node native unit tests for scripts/*.mjs
    triggers.yaml           # Tier 3: mutates_state + >=3 should_trigger / should_not_trigger
    scenarios/*.mjs         # Tier 4: disposable sandbox outcome scenarios
    receipt.json            # Tier 4: SHA-256 evaluation receipt verified in CI
```

## Mandatory Agent Rules

1. **Keep `SKILL.md` Lean and Vendor-Neutral:** `SKILL.md` MUST stay `<= 150` lines, define `name` matching its directory slug and a third-person `description` (`40`–`300` chars stating *what*, *when*, and *when NOT* to use), avoid single-vendor internal tool lock-in, and include `## Prerequisites`, `## Steps`, `## Verification`, plus `## Confirmation Gate` whenever `mutates_state: true`.
2. **Ship Complete Human Operator Docs (`README.md`):** Every skill MUST include `README.md` with `description` frontmatter and `## Platform Invocation`, `## Prerequisites and Permissions`, `## Blast Radius and Safety Gates`, `## Usage Examples`, and `## Verification Coverage`.
3. **Enforce Thin-Prose / Fat-Script Separation:** Complex parsing, token counting, schema checks, and multiline CLI payloads MUST reside in `scripts/*.mjs` (using file I/O instead of shell-interpolated Markdown and supporting `--dry-run`), covered by `evals/*.test.mjs`.
4. **Pass All Four Verification Tiers Before Release:** Every skill MUST ship `evals/triggers.yaml` (`>= 3` positive and `>= 3` near-miss negative prompts) and pass `specyard eval-skill` to stamp an up-to-date SHA-256 `evals/receipt.json` verified by `specyard validate`.

## DO and DON'T Examples

### DO: Third-Person Trigger, Fat Script With `--dry-run`, and Explicit Confirmation Gate

```markdown
---
name: specyard-merge
description: >-
  Verifies Yardmaster CI status, clean squash commit body, and AI trailers
  before squash-merging a GitHub PR. Use when the user confirms merging an open
  SpecYard PR; do not use for git branch rebases or code conflict resolution.
---

# SpecYard Governed Squash Merge

## Prerequisites
- Authenticated `gh` CLI and clean local working tree.

## Steps
1. Run `node ./scripts/squash-merge.mjs --pr <number> --dry-run` and inspect the report.

## Confirmation Gate
- Stop unless the user has explicitly confirmed merging this exact PR after green checks.

## Verification
- Confirm `local_main_sha` matches the merged remote `main` commit SHA.
```

### DON'T: Bloated Combined Docs, Shell-Interpolated Backticks, or Missing Evals

```markdown
---
name: merge
description: You can use me to merge stuff.
---
Run `gh pr merge --body "backticks `corrupt` in PowerShell"` immediately without asking.
```
