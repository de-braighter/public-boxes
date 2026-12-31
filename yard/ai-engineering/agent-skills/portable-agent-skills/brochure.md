---
id: brochure-portable-agent-skills
type: brochure
status: active
item_id: concept-portable-agent-skills
tagline: "Author procedural AI skills once, verify across four tiers, and deploy to every leading coding agent."
headline: "Turn fragile multi-step workflows into tested, cross-agent skills with zero vendor lock-in."
summary: "Human product brochure for concept-portable-agent-skills showcasing dual-audience skill packaging, four-tier verification, and specyard-skill-init."
target_audience:
  - "AI Enablement & Platform Teams"
  - "Staff & Principal Engineers"
  - "Engineering Managers"
highlights:
  - "Compiles one skill source cleanly into Antigravity, Claude Code, and Codex skill directories"
  - "Enforces four-tier verification with SHA-256 tamper-evident evaluation receipts"
  - "Includes the specyard-skill-init companion skill to scaffold compliant skill packages in seconds"
tags:
  - brochure
  - ai-engineering
  - skill
  - portability
---

# Portable Cross-Agent Skills and Four-Tier Verification — Product Showcase

## Executive Pitch

Complex operational workflows — opening governed pull requests, running preflight squash merges, or generating project-tailored compliance suites — break down when left to ad-hoc natural-language prompts. `concept-portable-agent-skills` treats AI skills like production software: authored once in a vendor-neutral package, verified across four automated tiers, and compiled simultaneously for **Antigravity**, **Claude Code**, and **Codex** without leaking human documentation into agent token budgets.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Agent Compatibility** | Separate copy-pasted prompt macros per IDE or vendor tool | Single `skills/<name>/` source compiled to `.agents/skills/` and `.claude/skills/` |
| **Quality Assurance** | Untested prose prompts that fail silently on edge cases | Four-tier verification (`node:test` script tests + sandbox scenario evals + SHA-256 `receipt.json`) |
| **Context Efficiency** | Verbose human tutorials stuffed directly into `SKILL.md` | Strict Dual-Audience split: lean `SKILL.md` for agents, rich `README.md` stripped at compile time |

## What Is Inside the Box

- **Normative Skill Datasheet (`datasheet.md`):** Rules governing `SKILL.md` frontmatter triggers, vendor-neutral wording, and four-tier evaluation.
- **Bundled Scaffolder Skill (`specyard-skill-init`):** Four-tier-verified companion skill (`--dry-run` -> `--confirm`) that scaffolds a complete `SKILL.md`, `README.md`, script, unit test, and sandbox scenario inside any Product Box.

## Adoption Impact

- **Repeatable Operational Excellence:** Eliminates shell-escaping bugs and forgotten steps across critical engineering workflows.
- **Future-Proof Portability:** Switch or combine AI coding agents across teams without rewriting a single operational runbook.
