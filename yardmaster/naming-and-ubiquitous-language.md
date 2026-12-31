---
id: rule-naming-and-ubiquitous-language
type: rule
status: active
scope: "global"
summary: >-
  Defines universal naming conventions, surface casing laws, abbreviation bans,
  and Ubiquitous Language glossary enforcement across all SpecYard artifacts.
tags:
  - naming
  - ubiquitous-language
  - glossary
  - readability
  - yardmaster
---

# Universal Naming and Ubiquitous Language Rules

Every document, schema, directory, CLI surface, skill, and source file in a SpecYard workbench is written once and read many times by both humans and AI agents. All artifacts MUST obey this universal naming contract alongside [AI-First Markdown Authoring Rules](./markdown-authoring.md).

## Table of Contents

- [Ubiquitous Language Glossary Contract (`yardmaster/glossary.yaml`)](#ubiquitous-language-glossary-contract-yardmasterglossaryyaml)
- [Casing Conventions by Artifact Surface](#casing-conventions-by-artifact-surface)
- [Universal Clarity, Acronym, and Shorthand Laws](#universal-clarity-acronym-and-shorthand-laws)
- [DO and DON'T Examples](#do-and-dont-examples)

## Ubiquitous Language Glossary Contract (`yardmaster/glossary.yaml`)

1. **Single Canonical Term Per Concept:** Every workbench MUST maintain `yardmaster/glossary.yaml` listing its canonical domain nouns (`term`), concise definitions (`definition`), and prohibited aliases (`forbidden_synonyms`).
2. **Cross-Zone Alignment:** Briefs, blueprints, Yardmaster rules, shop signs, datasheets, Mermaid diagrams, CLI commands, and code identifiers MUST use the exact canonical glossary terms. Introducing `forbidden_synonyms` in headings, IDs, tags, filenames, or code identifiers fails `specyard validate`.
3. **Agent Bootstrap:** Agents MUST consult the glossary returned by MCP `get_repo_rules` before naming new specifications, modules, or types.

## Casing Conventions by Artifact Surface

| Artifact Surface | Required Case | Compliant Examples | Non-Compliant Examples |
| :--- | :--- | :--- | :--- |
| Directories, filenames (except `AGENTS.md`, `CLAUDE.md`, `README.md`, `SKILL.md`), entity `id`s, `tags`, skill names, CLI commands & flags | `kebab-case` | `code-readability`, `bp-naming-and-readability`, `--dry-run` | `codeReadability`, `bp_naming`, `--dryRun` |
| YAML frontmatter keys, `specyard.yaml` keys, `glossary.yaml` keys, MCP tool arguments & JSON response fields | `snake_case` | `when_to_visit`, `mandatory_purchases`, `forbidden_synonyms` | `whenToVisit`, `MandatoryPurchases` |
| Code types, interfaces, classes, Zod schema constants (`*Schema`), enum types | `PascalCase` | `LoadedWorkbench`, `PriceTagView`, `McpServer` | `ILoadedWorkbench`, `MCPServer`, `price_tag_view` |
| Code functions, methods, variables, parameters, object properties | `camelCase` | `classifyPullRequestDiff`, `relativePath`, `adoptedItemIds` | `wb`, `rel_path`, `handle_data` |
| Module-level immutable scalar/regex constants | `UPPER_SNAKE_CASE` | `MAX_SOURCE_LINE_COUNT`, `ITEM_COORDINATE_REGEX` | `maxLines`, `r1` |

## Universal Clarity, Acronym, and Shorthand Laws

1. **Optimize for the 10:1 Reader:** Names MUST state domain meaning and role explicitly (`workbench`, `datasheet`, `frontmatter`, `migrationByPath`, `workflowEntries`, `relativePath`, `absolutePath`) without vowel-stripped or ambiguous shorthand (`wb`, `ds`, `fm`, `mig`, `wf`, `rel`, `abs`, `ctx`, `mgr`, `tmp`, `res`, `val`, `obj`, `arr`, `cfg`, `pkg`, `err`, `fn`, `cb`).
2. **Acronyms as Ordinary Words:** Standard technical acronyms (`Ast`, `Cli`, `Mcp`, `Sha256`, `Url`, `Json`, `Yaml`, `Id`, `Pr`, `Ci`, `Ai`, `Io`, `Os`, `Http`, `Utf8`) MAY be used and MUST follow normal word casing (`parseJsonSchema`, `startMcpServer` — never `parseJSONSchema` or `startMCPServer`).
3. **Descriptive Mermaid Node IDs and Headings:** Mermaid node identifiers and Markdown headings MUST be self-explanatory in isolation (`ValidateReceipts["Validate Repository Receipts"]` rather than `N1["Step 1"]`).

## DO and DON'T Examples

### DO: Canonical Glossary Terms and Word-Cased Acronyms

```ts
export function inspectMcpDatasheetView(
  workbench: LoadedWorkbench,
  itemId: string,
): DatasheetView { ... }
```

### DON'T: Synonym Drift, Screaming Acronyms, and Cryptic Shorthand

```ts
export function getMCPTechCardInfo(
  wb: LoadedWorkbench,
  id: string,
): ITechCardData { ... }
```
