---
id: concept-readable-code-and-naming
type: concept
status: active
version: "1.1.1"
releases:
  - version: "1.1.1"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,tests}/**"
summary: >-
  Enforces intention-revealing naming grammar, Command-Query verbs, zero cryptic
  shorthand or noise affixes, <=3 positional parameters, and <=3 nesting depth.
tags:
  - readability
  - naming
  - cognitive-load
  - guard-clauses
  - ubiquitous-language
category: code-readability
when_to_use:
  - "All production and test source code across any programming language in a SpecYard workbench"
  - "Multi-human and AI-assisted repositories optimizing for fast comprehension, grepability, and low review friction"
when_not_to_use:
  - "Minified build outputs or auto-generated machine schemas under dist/ or .specyard/schemas/"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Intention-Revealing Naming and Low-Cognitive-Load Code

This mandatory product box optimizes source and test code for the **reader** across any programming language, pairing with [Universal Naming and Ubiquitous Language Rules](../../../../yardmaster/naming-and-ubiquitous-language.md) and [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates mental decoding of cryptic variables (`wb`, `fm`, `ds`, `ctx`, `res`) across reviews and AI `grep` scans | Identifiers are slightly longer to write (`workbench`, `frontmatter`, `datasheet`) |
| Command-Query verb discipline exposes hidden I/O and mutations at the call site | Requires renaming vague catch-all helpers (`processData`, `handleInput`) |
| `<= 3` parameters and `<= 3` nesting depth force flat, self-documenting functions | Functions with `4+` inputs require defining a named options type |

## Structural Datasheet

```mermaid
flowchart LR
  Write["Author / AI Agent Writes Code"] --> Grammar["Apply Part-of-Speech & Command-Query Naming"]
  Grammar --> Flatten["Apply Guard Clauses (<= 3 Nesting) & Options Objects (<= 3 Params)"]
  Flatten --> Inspect["specyard validate (Synonym, Shorthand, Noise, Param & Nesting Check)"]
```

| Identifier Kind | Required Grammatical Form | Compliant Examples | Prohibited Examples |
| :--- | :--- | :--- | :--- |
| **Boolean / Predicate** | Positive auxiliary verb + condition (`is*`, `has*`, `can*`, `should*`, `matches*`, `includes*`) | `isCatalogSpec`, `hasTopPermissions`, `touchesYardSkills` | `valid`, `flag`, `isNotDisabled` |
| **Pure Query Function** | Specific query verb + domain noun (`compute*`, `parse*`, `resolve*`, `inspect*`, `validate*`, `format*`, `build*`) | `classifyPullRequestDiff`, `computeSkillContentSha256` | `handleDiff`, `processHash`, `doCheck` |
| **I/O or Mutating Command** | Specific action verb + domain noun (`load*`, `read*`, `write*`, `emit*`, `run*`, `evaluate*`, `delete*`) | `loadWorkbenchManifest`, `writeCompiledArtifacts` | `workbenchData`, `manageFiles` |
| **Collection / Lookup** | Plural noun for sequences; `<value>By<Key>` for maps/records | `adoptedItemIds`, `findings`, `specById`, `minVersionById` | `itemList`, `specArr`, `map`, `dict` |
| **Measured / Path Value** | Domain noun + explicit unit, encoding, or path relativity | `relativePath`, `absolutePath`, `timeoutMs`, `contentSha256` | `rel`, `abs`, `timeout`, `hash` |

## Mandatory Agent Rules

1. **Zero Cryptic Shorthand or Single-Letter Variables:** Code MUST NOT declare single-letter identifiers or vowel-stripped shorthand (`wb`, `ds`, `fm`, `mig`, `wf`, `rel`, `abs`, `res`, `val`, `obj`, `arr`, `tmp`, `mgr`, `ctx`, `cfg`, `pkg`, `err`, `fn`, `cb`). Even sort comparators MUST use descriptive words (`(left, right)`).
2. **Zero Noise Affixes or Screaming Acronyms:** Identifiers MUST NOT use vacuous suffixes/prefixes (`*Helper`, `*Util`, `*Utils`, `*Manager`, `*Object`, Hungarian `I*` interfaces) and MUST case acronyms as ordinary words (`McpServer`, `AstIssue`, `YamlSyntax`).
3. **Maximum `3` Positional Parameters:** Functions and methods MUST declare at most `3` positional parameters and MUST NOT accept raw boolean behavior flags; pass a named options object instead.
4. **Maximum `3` Control-Flow Nesting Levels:** Functions MUST exit early via guard clauses so nested `if` / `for` / `while` / `switch` / `try` blocks never exceed depth `3`.
5. **Comments State *Why*, Never *What*:** Authors MUST NOT write narrative comments restating syntax; extract an intention-revealing function instead, reserving comments for non-obvious invariants or external protocol constraints.

## DO and DON'T Examples

### DO: Guard Clauses, Options Object, and Intention-Revealing Domain Names

```ts
export function resolveAdoptedDatasheets(options: {
  readonly workbench: LoadedWorkbench;
  readonly repositoryId: string;
}): readonly DatasheetView[] {
  const repository = options.workbench.manifest.workbench.repositories.find(
    (candidate) => candidate.id === options.repositoryId,
  );
  if (!repository) {
    return [];
  }
  return repository.adopted.map((coordinate) =>
    getCatalogDatasheet(options.workbench.specs, coordinate),
  );
}
```

### DON'T: Shorthand Soup, Excess Positional Flags, and Deep Pyramids

```ts
export function procRepoHelper(
  wb: LoadedWorkbench,
  id: string,
  incOpt: boolean,
  strict: boolean,
): any[] {
  const r = wb.manifest.workbench.repositories.find((e) => e.id === id);
  if (r) {
    if (incOpt) {
      for (const c of r.adopted) {
        if (strict) {
          // 4 levels deep!
        }
      }
    }
  }
  return [];
}
```
