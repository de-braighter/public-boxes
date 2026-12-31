---
id: brochure-change-specification
type: brochure
status: active
item_id: concept-change-specification
tagline: "Agree on one page before an agent writes a thousand lines."
headline: "From the issue to a test that proves it."
summary: "Human product brochure for concept-change-specification: a one-page agreement with acceptance criteria, a skill that drafts it, and a check that finds its tests."
target_audience:
  - "Product Owners"
  - "Teams That Build With Coding Agents"
  - "Teams With a Duty to Show Evidence"
highlights:
  - "An agent drafts, a person decides"
  - "Every acceptance criterion leads to its test"
  - "One Markdown file per change, beside the code"
tags:
  - brochure
  - ai-engineering
  - sdlc
  - requirements
---

# Change Specification — Product Showcase

## Executive Pitch

An agent builds quickly what it understood. If it understood the wrong thing, the whole pull request is wrong. This box asks for one page first: the goal, the limit, and a few criteria that anyone can read. The agent drafts it from the issue. You correct two sentences instead of forty files.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Understanding** | The review finds out what was meant | The criteria were agreed before the first line |
| **Open Points** | The agent guesses | The agent asks, and the question is on the page |
| **Evidence** | "It is tested" | Each criterion names its test, and CI checks it |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** when a specification is needed, who approves, and how tests refer to it.
- **Skill (`skills/change-specification-draft`):** writes the draft from an issue, with a preview first.
- **Check (`checks/check-change-specifications.mjs`):** form, open questions and the test of each criterion.
- **Example (`files/SHOP-123-voucher-code.md`)** and a **guide** for the first weeks.

## Adoption Impact

- **Small fixes stay small:** they need the issue only.
- **No tool to buy:** the page is Markdown in Git, and the check needs Node.js alone.
