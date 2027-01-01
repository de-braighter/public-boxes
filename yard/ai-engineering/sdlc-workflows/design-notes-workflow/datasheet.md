---
id: concept-design-notes-workflow
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "docs/design-notes/**"
summary: >-
  Replaces multi-PR specification bureaucracy with a lightweight DN-0001
  trigger gate, numbered Design Notes index, markdown-only designer rubric, and
  single-PR delivery.
tags:
  - design-note
  - architecture-decisions
  - sdlc
  - single-pr
  - agent-workflow
category: decision-governance
when_to_use:
  - "Product and platform workbenches recording load-bearing architectural, schema, or contract decisions without splitting changes into three pull requests"
  - "Teams pairing a markdown-only designer subagent for draft proposals with cohesive single-PR implementation"
when_not_to_use:
  - "Throwaway one-off scripts with no shared contracts, persisted schemas, or team review"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-ai-first-markdown
    - concept-portable-agent-skills
  conflicts_with: []
---

# Lightweight Design Notes Gate and Single-PR Workflow

This Product Box establishes a low-ceremony **Design Notes** loop (`docs/design-notes/DN-NNNN-<slug>.md`) modeled after production BizDevOps workbenches. Localized changes and bugfixes proceed directly to code, while load-bearing boundary, contract, or schema changes draft a numbered Design Note and ship cohesively alongside the implementation.

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates three-PR phase bureaucracy while preserving explicit architectural traceability | Requires engineers and agents to evaluate the `DN-0001` trigger list before coding |
| Dedicated `designer` subagent drafts markdown-only proposals without premature code edits | Long-lived repositories must keep `DN-0000-index.md` synchronized (automated by check script) |
| Deterministic check script catches unindexed Design Notes and missing frontmatter in CI | Does not replace external enterprise architecture boards when org-wide ratification is required |

## Structural Datasheet

```mermaid
flowchart LR
  Intake["Change Request"] --> Trigger{"Load-Bearing? (DN-0001)"}
  Trigger -- "Localized" --> Implement["Implement & Test Directly"]
  Trigger -- "Boundary / Contract / Schema" --> Designer["designer Subagent (Draft DN-NNNN)"]
  Designer --> Approve["Human Reviews & Adopts Direction"]
  Approve --> Implement
  Implement --> Check["check-design-notes-index.mjs + PR"]
```

```text
docs/design-notes/
  DN-0000-index.md                    # Sequential catalogue of all Design Notes
  DN-0001-design-notes-gate.md        # Authoritative trigger criteria ("When to write one")
  DN-NNNN-<short-slug>.md             # Numbered Design Note records
tools/checks/concept-design-notes-workflow/
  check-design-notes-index.mjs        # Deterministic index & frontmatter verifier
```

## Mandatory Agent Rules

1. **Consult `DN-0000` and `DN-0001` First:** Before touching cross-module boundaries, public APIs, persisted database/manifest schemas, or security gates, agents MUST read `docs/design-notes/DN-0000-index.md` and `DN-0001`. Do not decide from memory.
2. **Skip Ceremony on Localized Work:** When `DN-0001` classifies a change as localized (bugfix, internal refactor, routine test, or existing pattern), agents MUST proceed directly to implementation without inventing boilerplate Design Notes.
3. **Markdown-Only `designer` Drafts:** When a new Design Note is required, agents MUST invoke `design-note-draft` (and the `designer` subagent rubric) to allocate the next `DN-NNNN` number, draft concrete Context, Decision, and Consequences sections without `TBD` placeholders, and ask human approval before adopting architectural direction.
4. **Trace Load-Bearing Contracts:** Pull requests implementing a Design Note MUST cite its `DN-NNNN` identifier in the PR rationale body.

## DO and DON'T Examples

### DO: Numbered, Concrete Design Note Registered in `DN-0000`

```markdown
---
description: "Introduces outbox-backed Kafka event publishing for employee badge punches."
---

# DN-0014: Transactional Outbox for Badge Punch Events

## Context

Direct dual-writes between PostgreSQL and Kafka lose events on broker timeouts.

## Decision

Persist outbound events in `punch_outbox` within the domain transaction and relay asynchronously.
```

### DON'T: Unindexed Ad-Hoc Memos or Placeholder Prose

```markdown
# Some Architecture Thoughts

TODO: Decide later whether we use Kafka or REST here (TBD).
```
