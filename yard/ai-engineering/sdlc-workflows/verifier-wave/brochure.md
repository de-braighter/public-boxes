---
id: brochure-verifier-wave
type: brochure
status: active
item_id: concept-verifier-wave
tagline: "Parallel four-gate read-only pre-PR verification wave across build, review, architecture, and quality."
headline: "Catch real defects, boundary leaks, and missing Design Note citations before opening a pull request."
summary: >-
  Human product brochure for concept-verifier-wave showcasing the four parallel
  read-only verifier rubrics and deterministic verdict aggregation.
target_audience:
  - "Software Engineers & Tech Leads"
  - "Principal Architects & Quality Leads"
  - "AI-Assisted Product Teams"
highlights:
  - "Pairs one fan-in verifier-wave skill with four specialized read-only subagent rubrics (no 1:1 skill bloat)"
  - "Evaluates build/test health, adversarial logic/security defects, hexagonal & Domain Brain alignment, and code readability simultaneously"
  - "Aggregates structured JSON gate verdicts deterministically via aggregate-verdicts.mjs into PASS or BLOCK"
  - "Projects native agent definitions automatically into Claude Code, Antigravity/Codex, GitHub Copilot, and OpenCode"
tags:
  - brochure
  - ai-engineering
  - sdlc
  - verifier-wave
  - quality-gates
---

# Parallel Read-Only Verifier Wave — Product Showcase

## Executive Pitch

An AI agent that just wrote 500 lines of code carries strong confirmation bias when asked to "check your own work" in the same prompt window. `concept-verifier-wave` solves self-review blindness by dispatching **four fresh, read-only subagents in parallel** against the exact Git diff — separating build verification, adversarial bug hunting, architectural boundary checks, and code-quality inspection into crisp `PASS | BLOCK` JSON verdicts before a human reviewer ever spends time on the pull request.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Review Objectivity** | Authoring agent rubber-stamps its own diff in a polluted context window | Four isolated read-only subagents inspect the diff with specialized adversarial rubrics |
| **Skill Maintenance** | Separate ad-hoc review prompts drift and get skipped selectively | Single `verifier-wave` fan-in skill dispatches all four canonical rubrics together |
| **Verdict Clarity** | Wall-of-text review prose mixes minor style nits with critical bugs | Structured `BLOCK`, `SHOULD_FIX`, and `NIT` findings aggregated by `aggregate-verdicts.mjs` |
| **Cross-Harness Portability** | Subagents locked to a single vendor folder | Initializr projects rubrics to `.claude/agents/`, `.agents/agents/`, `.github/agents/`, and `.opencode/agents/` |

## What Is Inside the Box

- **Normative Datasheet (`datasheet.md`):** Rules governing parallel four-gate fan-out, read-only isolation, deterministic aggregation, and `INCONCLUSIVE` transparency.
- **Four Read-Only Subagent Rubrics (`agents/verifier-*.md`):**
  - `verifier-build-test` — verifies build and automated test execution for the target repository.
  - `verifier-reviewer` — hunts adversarially for logic bugs, race conditions, resource leaks, and security flaws.
  - `verifier-architecture` — checks hexagonal/module boundaries, Domain Brain alignment, and `DN-NNNN` traceability.
  - `verifier-quality` — checks function/file size limits, dead/commented-out code, and test meaningfulness.
- **Fan-In Orchestrator Skill (`skills/verifier-wave/`):** Cross-agent skill plus zero-dependency `aggregate-verdicts.mjs` producing consolidated Markdown gate reports.

## Adoption Impact

- **Higher First-Time-Right PR Rate:** Catches missing tests, subtle null/concurrency bugs, and boundary violations locally before CI and human code review.
- **Scripts Before Skills Discipline:** Keeps verdict math (`PASS` vs. `BLOCK` vs. `INCONCLUSIVE`) in a tested Node script while reserving subagents purely for engineering judgment.
