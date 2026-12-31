---
id: shop-schema-validation
type: shop
status: active
sector: software-engineering
summary: >-
  Specialist shop for YAML/JSON boundary schemas, metamodel parsing, and Markdown AST inspection.
when_to_visit: >-
  When parsing untrusted manifests, frontmatter, CLI inputs, exporting JSON
  Schemas, or inspecting CommonMark/GFM Markdown structure.
when_not_to_visit: >-
  For general TypeScript code formatting (`typescript-coding`), overall system
  layering (`application-architecture`), or test runners (`automated-testing`).
tags:
  - shop
  - validation
  - ast
---

# Schema Validation and AST Inspection Shop

Welcome to `software-engineering/schema-validation`. Choose boundary parsers that turn raw text into strongly typed domain structures once at the I/O edge.

## Advisor Decision Questions

1. **Structured Config vs. Prose AST:** Are you validating structured key-value data (YAML/JSON frontmatter and manifests) or inspecting Markdown syntax trees (headings, links, code fences, HTML nodes)?
2. **Schema Reuse:** Do your runtime validation contracts also need to export machine-readable JSON Schemas for IDEs and AI metamodel introspection?
