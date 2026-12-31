---
id: shop-code-readability
type: shop
status: active
sector: software-engineering
scope: "{src,tests}/**"
summary: >-
  Governs language-agnostic code readability, intention-revealing identifier
  grammar, parameter discipline, and low-nesting control flow across all codebases.
when_to_visit: >-
  Before writing or refactoring source or test code in any programming language
  to apply part-of-speech naming, Command-Query verbs, and cognitive-load limits.
when_not_to_visit: >-
  For language-specific TypeScript compiler flags (typescript-coding), system
  topology (application-architecture), or Markdown formatting (markdown-authoring).
tags:
  - shop
  - readability
  - naming
  - ubiquitous-language
  - cognitive-load
---

# Code Readability Specialist Shop (`software-engineering/code-readability`)

Welcome to the cross-language specialist shop for **Reader-First Source and Test Code**. Because code is read far more often than it is written, every software repository in a SpecYard workbench adopts the baseline readability standard in this shop alongside its stack-specific coding shop.

## Advisor Triage Questions

1. **Can an unfamiliar reader tell pure computation from side effects by name alone?** Pure calculations MUST use query verbs (`compute*`, `parse*`, `resolve*`, `inspect*`, `validate*`, `format*`), while filesystem, network, or state mutations MUST use command verbs (`load*`, `read*`, `write*`, `emit*`, `execute*`, `run*`).
2. **Does the signature or control flow force mental stack juggling?** Flatten nested conditionals with guard clauses (`<= 3` nesting depth) and group `> 3` positional inputs into a named options object.
