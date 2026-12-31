---
id: brochure-requirement-test-evidence
type: brochure
status: active
item_id: concept-requirement-test-evidence
tagline: "Show what was tested, without a table kept by hand."
headline: "The auditor asks for one requirement. You open one file."
summary: "Human product brochure for concept-requirement-test-evidence: a table per release from the issue to the test result."
target_audience:
  - "Teams With Audits"
  - "Quality Managers"
  - "Suppliers Who Must Prove Their Work"
highlights:
  - "From issue to criterion to test to result, in one table"
  - "Written by the pipeline from the real run"
  - "Says plainly what was not proven"
tags:
  - brochure
  - quality-engineering
  - audit
---

# Evidence From Issue to Test Result — Product Showcase

## Executive Pitch

In regulated work it is not enough that something was tested. You must show it, sometimes years later. Teams then keep large tables that are out of date the day after. This box lets the pipeline write the table for each release, from the tests that really ran.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Traceability** | A table kept by hand | A file per release, written by the run |
| **Gaps** | Found by the auditor | Fail the run |
| **Which Version** | Somebody remembers | The revision stands in the file and on the image |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** how a test names what it proves, and what may never be touched.
- **Starter (`files/`):** the script, a workflow for releases and a setting for Maven.
- **Guide (`adoption/`):** how to begin when old requirements have no criteria.

## Adoption Impact

- **No promise of conformity:** the file helps with an audit. Whether it satisfies a norm is decided by your auditor.
- **Keep it yourself:** GitHub deletes the files of a run after 90 days in this starter.
