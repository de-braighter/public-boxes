---
id: concept-domain-brain-authority
type: concept
status: active
version: "1.0.0"
scope: "**/*"
summary: >-
  Enforces a cited Domain Brain authority (context/overview.md, glossary.md,
  domains/*/dependencies.md) so agents ground every domain fact and report gaps
  rather than guessing from system names.
tags:
  - domain-authority
  - domain-brain
  - ubiquitous-language
  - citations
  - sdlc
category: domain-governance
when_to_use:
  - "Multi-system or domain-rich products where inferring upstream/downstream interfaces from service names causes costly integration defects"
  - "BizDevOps teams separating BA-owned domain truth from engineering code repositories"
when_not_to_use:
  - "Pure low-level technical libraries with zero business domain entities or external system integrations"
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

# Cited Domain Brain Authority (`context/`, `glossary.md`, `domains/`)

This Product Box prevents hallucinated domain rules and guessed system interfaces by establishing an explicit **Domain Brain Authority** (either `docs/brain/` in a single-repo workbench or `specs/<project>-brain/` in a poly-repo umbrella) paired with a read-only `domain-explainer` subagent rubric and deterministic Brain structure check.

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates "guessing from a service name" when wiring upstream/downstream data flows | Domain analysts or product owners must curate `glossary.md` and `dependencies.md` |
| Read-only `domain-explainer` surfaces explicit Brain gaps instead of inventing business rules | Adds one quick citation lookup before authoring domain-heavy code or Design Notes |
| Works identically as `docs/brain/` (single-repo) or a dedicated sibling clone (`specs/*-brain/`) | Requires discipline not to duplicate Brain facts as stale copies in service READMEs |

## Structural Datasheet

```mermaid
flowchart LR
  Question["Domain Fact or Interface Question"] --> Lookup["search-domain-brain.mjs + domain-explainer"]
  Lookup --> Found{"Covered in Brain?"}
  Found -- "Yes" --> Cite["Cite Brain Path & Section in Design / Code"]
  Found -- "No / Ambiguous" --> Escalate["Report Brain Gap to Domain Owner (Never Guess)"]
```

```text
docs/brain/ (single-repo) OR specs/<project>-brain/ (poly-repo sibling)
  context/
    overview.md                       # System landscape and core domain map
  glossary.md                         # Canonical business terms and definitions
  domains/<domain-slug>/
    dependencies.md                   # Authoritative who-feeds-what & interface contracts
```

## Mandatory Agent Rules

1. **Consult the Brain Before Asserting Domain Facts:** Before stating any business rule, domain term definition, data source, or upstream/downstream system interface, agents MUST read the Domain Brain (`context/overview.md`, `glossary.md`, and `domains/<domain>/dependencies.md`) and cite the exact file path and heading.
2. **Never Infer Interfaces From System Names:** Agents MUST NOT guess who-feeds-what or topic/endpoint semantics from repository or service names.
3. **Read-Only Ownership Respect:** Coding agents and `domain-explainer` MUST treat the Domain Brain as read-only unless explicitly tasked by the domain owner to author Brain documentation; when code and Brain disagree, report the discrepancy rather than silently overwriting the Brain.
4. **Surface Brain Gaps Explicitly:** When the Domain Brain does not answer a domain question or contains conflicting statements, agents MUST stop and report the exact gap instead of improvising an answer.

## DO and DON'T Examples

### DO: Cited Domain Fact With Explicit Brain Gap Escalation

```markdown
- Badge punch ingestion reads from Kafka topic `timekeeping.raw-punches.v2` (cited: `specs/tapas-brain/domains/ingestion/dependencies.md#upstream-feeds`).
- **Open Brain Gap:** Grace-period rounding for overnight shifts is not yet defined in `glossary.md`; escalate to BA before coding rounding rules.
```

### DON'T: Infer System Contracts From Repository Names

```markdown
Because the sibling service is named `elze-adapter-service`, it probably pushes employee master data directly to our REST API.
```
