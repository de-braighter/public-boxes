---
id: shop-agent-skills
type: shop
status: active
sector: ai-engineering
scope: "yard/**/skills/**"
summary: >-
  Governs cross-agent SKILL.md workflows, dual human/AI documentation, portable
  fat-script helpers, and four-tier skill verification across all domains.
when_to_visit: >-
  Before authoring, bundling, documenting, or evaluating any cross-agent skill
  (SKILL.md) for Antigravity, Claude Code, or Codex in any Yard sector.
when_not_to_visit: >-
  For always-on repository rules (yardmaster/), static architecture datasheets
  without executable runbooks, or TypeScript application module rules (typescript-coding).
tags:
  - shop
  - ai-engineering
  - skills
  - evaluation
  - documentation
---

# Agent Skills Specialist Shop (`ai-engineering/agent-skills`)

Welcome to the cross-domain specialist shop for **Cross-Agent Skill Engineering**. Every operational workflow packaged as a `SKILL.md` inside a SpecYard Product Box MUST comply with the mandatory skill engineering datasheet in this shop before compilation to `.agents/skills/` and `.claude/skills/`.

## Advisor Triage Questions

1. **Should this be a Skill or a Datasheet Rule?** Always-on invariants (such as maximum file length or banned packages) belong in a concept/architecture datasheet (`get_repo_rules`). Multi-step on-demand procedures (such as preparing a governed PR, running a migration, or executing a squash merge) belong in a `SKILL.md`.
2. **Does the workflow mutate local or remote state?** If yes (`mutates_state: true`), the skill MUST declare a `## Confirmation Gate` in `SKILL.md`, document its blast radius in `README.md`, and prove abort-on-failure behavior in `evals/scenarios/`.
