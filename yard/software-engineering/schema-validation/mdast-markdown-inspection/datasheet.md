---
id: concept-mdast-markdown-inspection
type: concept
status: active
version: "1.0.0"
scope: "src/core/schema/**"
summary: >-
  Deterministic CommonMark and GFM Markdown AST parsing using unified,
  remark-parse, and remark-gfm for structural, link, image, and Mermaid linting.
tags:
  - markdown
  - ast
  - mdast
  - remark
  - linting
category: schema-validation
when_to_use:
  - "Enforcing structural AI-first Markdown rules across headings, TOC anchors, code fences, links, images, and raw HTML"
  - "Coupling Markdown body validation with parsed YAML frontmatter contracts in CI"
when_not_to_use:
  - "Simple plain-text string length checks where Markdown syntax structure is irrelevant"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - unified
    - remark-parse
    - remark-gfm
    - "@types/mdast"
  min_team_size: 1
  requires:
    - concept-zod-frontmatter-validation
  conflicts_with: []
---

# CommonMark and GFM AST Inspection With Remark (mdast)

Markdown bodies are parsed into a typed **mdast** syntax tree using `unified`, `remark-parse`, and `remark-gfm` so structural rules, cross-file links, image contracts, TOC anchors, and raw HTML bans execute without brittle regular-expression heuristics. Follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Full CommonMark + GFM compliance (handles nested blockquotes, tables, and multiline HTML accurately) | Adds three small, pure-ESM `unified` ecosystem packages |
| Exact source line and column positions on every `heading`, `code`, `link`, `image`, and `html` node | Custom AST visitors must be maintained when new SpecYard authoring rules are added |
| Enables reliable cross-document relative link and `#anchor` slug verification | Slightly slower than naive line counting on multi-thousand-file repositories |

## Structural Datasheet

```mermaid
flowchart LR
  Body["Markdown Body (post-frontmatter)"] --> Parse["unified().use(remarkParse).use(remarkGfm).parse()"]
  Parse --> Tree["Typed mdast Root"]
  Tree --> Headings["Heading, Single-H1 & TOC Anchor Check"]
  Tree --> Fences["Typed Code Fence & Mermaid Header Check"]
  Tree --> Assets["Relative Link, ./assets/ Image & Raw HTML Check"]
```

```text
src/core/schema/
  markdown-ast.ts       # unified + remark-parse + remark-gfm parser & typed tree walk
  markdown-lint.ts      # SpecYard rule evaluators mapping AST nodes to line-accurate findings
```

## Mandatory Agent Rules

1. Markdown linting MUST parse document bodies with `unified().use(remarkParse).use(remarkGfm)` rather than line-by-line regex fence tracking.
2. Node line numbers reported in validation findings MUST add the frontmatter line offset (`bodyStartLine - 1`) to `node.position.start.line`.
3. Every `html` AST node outside fenced code blocks or inline code spans MUST fail with `no-raw-html`.
4. Relative `link` targets (excluding pure `#anchor` and `http(s)://` URLs) MUST be resolved relative to the source Markdown file's directory and verified on disk.

## DO and DON'T Examples

### DO: Inspect Typed `mdast` Nodes With Accurate Line Offsets

```ts
const tree = unified().use(remarkParse).use(remarkGfm).parse(bodyContent);
for (const node of visitNodes(tree)) {
  if (node.type === "code" && !node.lang) {
    issues.push({ line: offset + (node.position?.start.line ?? 1), rule: "typed-code-fence", message: "..." });
  }
}
```

### DON'T: Strip HTML or Parse Links With Ad-Hoc Regular Expressions

```ts
// VIOLATION: breaks on code spans, multiline comments, and nested Markdown links
if (/<!--/.test(rawMarkdownBody)) {
  throw new Error("HTML detected");
}
```
