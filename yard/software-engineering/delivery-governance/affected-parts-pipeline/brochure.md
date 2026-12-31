---
id: brochure-affected-parts-pipeline
type: brochure
status: active
item_id: concept-affected-parts-pipeline
tagline: "Backend and frontend in one repository, without building both for a typo."
headline: "One pipeline, one required check, only the work that matters."
summary: "Human product brochure for concept-affected-parts-pipeline: a GitHub Actions workflow that builds the affected parts and ends in one gate."
target_audience:
  - "Teams With Backend and Frontend in One Repository"
  - "Platform Teams"
  - "Tech Leads"
highlights:
  - "Builds only what a pull request touches"
  - "One required check that always answers"
  - "A file that nobody listed builds everything"
tags:
  - brochure
  - software-engineering
  - delivery
  - ci
---

# Pipeline for the Affected Parts — Product Showcase

## Executive Pitch

One repository for both sides keeps a change together. But then a corrected comma in the manual waits for Java, Angular and a browser. The usual filters of GitHub cause the next trouble: a required check that never starts blocks the merge. This box solves both with one workflow and a short script that you can read in a minute.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Documentation Change** | Builds both sides | Two short jobs |
| **Change of the Contract** | Easy to forget one side | Builds both sides and tries them in a browser |
| **Branch Rule** | A list of checks that someone must maintain | One check: `gate` |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** how to add a part, and what must never be done to turn a run green.
- **Workflow (`files/verify.workflow.yml`):** backend, frontend, browser and gate, with pinned actions.
- **Script and list (`files/tools/`):** which files belong to which part.
- **Guide (`adoption/`):** including the branch rule.

## Adoption Impact

- **Ready for the starters:** the workflow calls the commands that the boxes for Spring Boot and Angular set up.
- **Checks the specifications too:** when `concept-change-specification` is adopted, its check runs on every pull request.
