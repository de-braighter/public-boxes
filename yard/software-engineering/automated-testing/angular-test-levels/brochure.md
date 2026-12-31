---
id: brochure-angular-test-levels
type: brochure
status: active
item_id: concept-angular-test-levels
tagline: "One command that uses your application as a customer does."
headline: "From the button to the database, tested in a real browser."
summary: "Human product brochure for concept-angular-test-levels: page tests, a few browser journeys against the real backend, and an accessibility scan."
target_audience:
  - "Angular Teams"
  - "Tech Leads"
  - "Teams With Accessibility Duties"
highlights:
  - "Playwright starts frontend, backend and database by itself"
  - "Each page is scanned against the rules of WCAG 2.2 AA that a tool can check"
  - "A check refuses skipped tests and fixed waits"
tags:
  - brochure
  - software-engineering
  - testing
  - angular
---

# Test Levels for Angular — Product Showcase

## Executive Pitch

The frontend tests are green, the backend tests are green, and the order still fails, because nobody tried both together. This box adds the missing step without a heavy test suite: a few journeys in a real browser, against the real backend. The same run finds fields without a label.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Both Sides Together** | Someone clicks through before a release | A browser does it on each pull request |
| **Accessibility** | An audit at the end of the project | Plain faults stop the pull request |
| **Unstable Tests** | Repeated until they pass | They wait for a condition, not for a time |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** what belongs in a page test and what in a browser journey.
- **Starter (`files/`):** the configuration that starts both sides, a journey that orders by keyboard, and the accessibility scan.
- **Check (`files/tools/check-test-rules.mjs`):** names each skipped test, `.only` and fixed wait with its line.
- **Guide (`adoption/`):** for a new project and for one with old browser tests.

## Adoption Impact

- **Fits the other starters:** it uses the pages of `arch-angular-feature-application` and the database of `concept-spring-test-levels`.
- **Honest about its limits:** a clean scan is a start. Try the pages with a keyboard and a screen reader too.
