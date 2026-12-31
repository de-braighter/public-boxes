---
id: brochure-mdast-markdown-inspection
type: brochure
status: active
item_id: concept-mdast-markdown-inspection
tagline: "True CommonMark and GFM AST parsing that eliminates flaky regex Markdown linters."
headline: "Inspect headings, tables, TOC slugs, links, and Mermaid blocks with compiler-grade precision."
summary: "Human product brochure for concept-mdast-markdown-inspection covering unified/remark mdast parsing, exact line reporting, and zero-false-positive linting."
target_audience:
  - "Compiler & Linter Engineers"
  - "Documentation Tooling Leads"
  - "TypeScript Architects"
highlights:
  - "Parses Markdown into typed mdast syntax trees via unified, remark-parse, and remark-gfm"
  - "Eliminates false positives caused by # headings or HTML snippets inside fenced code blocks"
  - "Reports exact 1-based file and line coordinates for every structural violation"
tags:
  - brochure
  - software-engineering
  - markdown
  - ast
  - validation
---

# CommonMark and GFM AST Markdown Inspection — Product Showcase

## Executive Pitch

Regex-based Markdown linters inevitably embarrass themselves — flagging `# bash comments` inside code blocks as illegal H1 headings or miscounting lines across YAML frontmatter. `concept-mdast-markdown-inspection` powers SpecYard's structural document checks with real **CommonMark + GitHub Flavored Markdown (GFM) Abstract Syntax Trees (`mdast`)**, delivering compiler-grade accuracy and exact line numbers across thousands of specification lines.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Parsing Accuracy** | Fragile regexes trip over code examples and nested blockquotes | Full `mdast` syntax tree distinguishes prose headings from fenced code blocks |
| **Diagnostic Precision** | Vague file-level failures with wrong line offsets | Exact `file:line` offsets accounting for frontmatter boundaries |
| **Link & Visual Checks** | Undetected dead relative links, raw HTML injections, and untyped fences | Single AST walk verifies TOC slugs, relative file targets, Mermaid headers, and asset paths |

## What Is Inside the Box

- **Normative AST Datasheet (`datasheet.md`):** Authorized `unified`, `remark-parse`, `remark-gfm`, and `@types/mdast` dependency contract plus pure AST walker rules.
- **Line-Offset Discipline:** Proven frontmatter-offset calculation preserving exact editor jump-to-line diagnostics.

## Adoption Impact

- **Zero Linter False Positives:** Authors freely include `DON'T` Markdown and HTML examples inside four-backtick fences without tripping CI.
- **Reusable AST Foundation:** Powers both Yardmaster static linting and safe GFM table rendering in the HTML Showroom.
