---
id: brochure-design-notes-workflow
type: brochure
status: active
item_id: concept-design-notes-workflow
tagline: "Lightweight DN-0001 architectural decision gate, designer rubric, and single-PR traceability."
headline: "Record consequential technical decisions without slowing everyday coding with multi-PR bureaucracy."
summary: >-
  Human product brochure for concept-design-notes-workflow showcasing the
  DN-0001 trigger gate, markdown-only designer rubric, and index verifier.
target_audience:
  - "Solution & Technical Architects"
  - "Engineering Leads & Staff Engineers"
  - "BizDevOps Product Teams"
highlights:
  - "Separates localized everyday coding (zero ceremony) from load-bearing boundary, contract, and schema decisions"
  - "Bundles a markdown-only designer subagent rubric that drafts proposals without touching production code prematurely"
  - "Allocates sequential DN-NNNN identifiers deterministically via the design-note-draft companion skill"
  - "Enforces 100% DN-0000 index parity and frontmatter hygiene via a zero-dependency check script"
tags:
  - brochure
  - ai-engineering
  - sdlc
  - design-note
  - governance
---

# Lightweight Design Notes Workflow — Product Showcase

## Executive Pitch

Teams adopting AI coding agents face two opposite failure modes: either agents improvise silent architectural changes across modules with zero decision record, or heavyweight multi-PR spec gates turn a ten-line change into three pull requests. `concept-design-notes-workflow` brings the proven BizDevOps **Design Notes** pattern to any single-repo or poly-repo workbench — letting localized edits ship immediately while routing load-bearing contract, schema, and boundary decisions through a crisp `DN-NNNN` note in the very same pull request.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Everyday Velocity** | Heavy multi-PR spec gates slow routine bugfixes and small features | Localized work proceeds directly to code and tests under explicit `DN-0001` rules |
| **Architectural Control** | Agents silently alter schemas or module boundaries during implementation | `designer` subagent drafts a markdown-only `DN-NNNN` proposal for human sign-off first |
| **Decision Discoverability** | Scattered wikis and stale RFC folders drift out of sync | `check-design-notes-index.mjs` guarantees every `DN-NNNN` file is indexed in `DN-0000` |
| **PR Traceability** | Reviewers guess why a public contract changed months later | Squash-merged PRs cite `DN-NNNN` directly alongside the implementation |

## What Is Inside the Box

- **Normative Datasheet (`datasheet.md`):** Four enforceable agent rules governing `DN-0001` trigger triage, zero-ceremony localized work, markdown-only `designer` drafting, and PR citation.
- **Designer Subagent Rubric (`agents/designer.md`):** Scoped subagent instructions producing concrete, placeholder-free `DN-NNNN` proposals without touching application source files.
- **Deterministic Scaffolder Skill (`skills/design-note-draft/`):** Cross-agent skill with `scaffold-design-note.mjs` (`--dry-run` and `--confirm`) that computes the next free `DN-NNNN` number, scaffolds the note, and updates `DN-0000-index.md`.
- **Automated Check Script (`checks/check-design-notes-index.mjs`):** Zero-dependency check script executed by `specyard check` to catch orphan Design Notes, duplicate IDs, or missing frontmatter.

## Adoption Impact

- **Human Accountability Preserved:** AI accelerates option analysis and drafting, while human engineers retain explicit ownership of consequential technical direction.
- **Zero Lock-In:** Pure Markdown files under `docs/design-notes/` and a standalone Node check script work identically across GitHub, GitLab, and every AI coding harness.
