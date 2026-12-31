---
id: rule-markdown-authoring
type: rule
status: active
scope: "**/*.md"
summary: >-
  Defines mandatory authoring rules for AI-first Markdown documents, covering
  YAML frontmatter, controlled English (RFC 2119), file size limits, TOC
  thresholds, Mermaid-first diagrams, and structured formatting.
tags:
  - markdown
  - documentation
  - ai-readability
  - yardmaster
---

# AI-First Markdown Authoring Rules

All Markdown engineering briefs (`briefs/`), solution blueprints (`blueprints/`), workspace rules (`yardmaster/`), and specialist shop signs or datasheets (`yard/`) in a SpecYard workspace MUST follow this standard so both humans and AI agents can triage, search, and parse documents with minimal token overhead and zero ambiguity.

## Table of Contents

- [Frontmatter Contract](#frontmatter-contract)
- [Controlled Language and Semantics](#controlled-language-and-semantics)
- [Document Size, Hierarchy, and Chunking](#document-size-hierarchy-and-chunking)
- [Diagrams and Visual Assets](#diagrams-and-visual-assets)
- [Structured Content and Links](#structured-content-and-links)
- [DO and DON'T Examples](#do-and-dont-examples)

## Frontmatter Contract

Every Markdown file (`**/*.md`) in the repository MUST start with a valid YAML frontmatter block on line 1 so CI pipelines and AI agents can inspect file metadata within the first 20 lines without special-case exclusions.

### Governed Zone Documents (`briefs/`, `blueprints/`, `yardmaster/`, `yard/`)

| Field | Requirement | Allowed Values / Format | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `MUST` | Kebab-case string (e.g., `arch-modular-monolith`) | Globally unique identifier across the workspace |
| `type` | `MUST` | `brief` \| `blueprint` \| `rule` \| `shop` \| `concept` \| `architecture` \| `adr` \| `guide` | Determines schema validation and compiler routing; see [SpecYard Metamodel](./metamodel.md) |
| `status` | `MUST` | `draft` \| `active` \| `deprecated` | Prevents agents from applying unapproved or obsolete specs |
| `scope` | `SHOULD` | Glob pattern or domain (e.g., `src/api/**`, `global`) | Defines where a brief, blueprint, rule, or concept applies |
| `summary` | `MUST` | 1–2 sentences (max 240 characters) | States when an agent MUST read the full document |
| `tags` | `MAY` | List of lowercase kebab-case strings | Supports catalog filtering and MCP discovery |

### Repository & Compiled Markdown (`AGENTS.md`, `CLAUDE.md`, `README.md`)

Root documentation and compiler-emitted Markdown files outside the three source zones MUST declare at least `description` (10–240 characters) in YAML frontmatter, and compiler outputs MUST include `generated_by` instead of HTML comments.

> [!IMPORTANT]
> The Yardmaster validator (`specyard validate`) MUST reject any Markdown file in the repository with missing or invalid frontmatter.

## Controlled Language and Semantics

1. **Canonical Language:** All specifications and documentation MUST be written in clear, direct English to align with code identifiers and maximize LLM token efficiency.
2. **RFC 2119 Keywords:** Normative statements MUST use uppercase RFC 2119 keywords (`MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY`) instead of ambiguous phrasing such as *"try to"*, *"usually"*, or *"it is recommended"*.
3. **Ubiquitous Language:** Each domain concept MUST use exactly one canonical term across all documents. Authors MUST NOT introduce synonyms for stylistic variety.
4. **Atomic Sentences:** Bullet points SHOULD express one rule or fact per item.

## Document Size, Hierarchy, and Chunking

AI agents frequently inspect files via `grep` and partial line-range reads (`StartLine`–`EndLine`). Documents MUST stay modular and predictable:

| Metric | Threshold | Enforcement Rule |
| :--- | :--- | :--- |
| Document topic scope | 1 topic per file | Unrelated concerns MUST be split into separate atomic files |
| Maximum file length | `300` lines | Files exceeding `300` lines MUST be decomposed into sub-documents |
| Table of Contents (TOC) | `> 120` lines OR `> 4` `##` sections | Document MUST include a `## Table of Contents` right after the intro |
| Top-level heading (`#`) | Exactly `1` per file | Placed immediately below the YAML frontmatter |
| Heading progression | Sequential (`#` -> `##` -> `###`) | Authors MUST NOT skip heading levels (e.g., `##` to `####`) |
| Heading uniqueness | Context-specific titles | Headings MUST be descriptive and unique within the file |

## Diagrams and Visual Assets

Visual information MUST remain readable by text-only CLI tools, diffable in Git, and editable by AI agents.

```mermaid
flowchart LR
  Need["Need Visual Explanation"] --> CanCode{"Expressible as Diagram?"}
  CanCode -- "Yes" --> Mermaid["Use Fenced Mermaid Block"]
  CanCode -- "No (UI / Photo)" --> Asset["Store in ./assets/ + Alt Text + Text Takeaway"]
```

1. **Diagram-as-Code First:** Architecture, sequence, state, class, and entity-relationship visuals MUST be authored as fenced `mermaid` code blocks (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`). Authors MUST NOT commit PNG or SVG exports of diagrams as the source of truth.
2. **Safe Mermaid Labels:** Node labels containing parentheses, brackets, or special characters MUST be wrapped in double quotes (e.g., `NodeId["Service (HTTP)"]`). HTML tags MUST NOT be used inside Mermaid labels.
3. **Raster Image Fallback:** When a raster image (such as a UI screenshot) is unavoidable:
   - The file MUST reside in a local `./assets/` directory with a descriptive kebab-case filename (e.g., `./assets/checkout-validation-error.png`).
   - The Markdown image tag MUST include a semantic alt text.
   - A concise text takeaway MUST immediately follow the image so non-vision agents capture the normative meaning.

## Structured Content and Links

- **Tables Over Prose:** Conditional logic, parameter matrices, and trade-offs ("price tags") MUST be formatted as Markdown tables rather than narrative paragraphs.
- **Typed Code Fences:** Every fenced code block MUST declare a language identifier (e.g., `yaml`, `ts`, `bash`, `json`, `markdown`).
- **Explicit Relative Links:** Cross-references to other documents MUST use explicit relative Markdown links (e.g., `[Shared Core Adapters](../yard/architecture/shared-core-adapters.md)`), never vague prose references.
- **No Raw HTML:** Documents MUST use pure CommonMark and GitHub Flavored Markdown (GFM) without inline HTML tags.

## DO and DON'T Examples

### DO: Normative, Scoped, and Explicit

```markdown
## Database Boundary Rules

Modules MUST NOT query tables owned by another module directly.
Cross-module reads MUST call the owning module's public service interface; see [Module Contracts](./module-contracts.md).
```

### DON'T: Vague Prose and Implicit References

```markdown
## Rules

In general, please try to avoid reaching into another team's database tables if possible. Check the architecture docs for how services talk to each other.
```
