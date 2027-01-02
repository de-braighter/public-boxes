---
id: shop-frontend-architecture
type: shop
status: active
sector: software-engineering
scope: "{src,app,web,ui}/**"
summary: >-
  Specialist shop for modular web and frontend UI state boundaries, WCAG 2.2 AA
  accessibility invariants, keyboard focus discipline, CSS design tokens, and
  pages of Declarative Hexagon applications shaped by ui.yaml.
when_to_visit: >-
  Before building or refactoring web/UI components, client state management,
  data-fetching view boundaries, design-token stylesheets, or accessible forms and dialogs,
  and before shaping the page of a Declarative Hexagon application (ui.yaml).
when_not_to_visit: >-
  For backend HTTP/REST OpenAPI contracts (`api-design`), database schema
  migrations (`data-persistence`), or Node CLI entrypoints (`cli-tooling`).
tags:
  - shop
  - software-engineering
  - frontend-architecture
  - accessibility
  - design-system
---

# Frontend Architecture and Accessibility Specialist Shop (`software-engineering/frontend-architecture`)

Welcome to `software-engineering/frontend-architecture`. Modern web interfaces stay maintainable and accessible when pure state and view-model derivations are decoupled from network/DOM side effects and every interactive control obeys WCAG 2.2 AA semantics and tokenized styling.

## Advisor Triage Questions

1. **Are you structuring frontend features, client state, or server-data view components?** Adopt `concept-modular-ui-state-boundaries` to isolate pure view-model selectors and state transitions from async fetch adapters and DOM mutation effects.
2. **Are you authoring HTML/JSX templates, CSS themes, forms, modals, or interactive widgets?** Adopt `concept-wcag-accessible-design-system` to enforce semantic landmarks, WCAG 2.2 AA contrast, `:focus-visible` keyboard navigation, and zero-magic-hex CSS design tokens.
3. **Does the page belong to an application that Declarative Hexagon runs?** Adopt `concept-declarative-application-pages` first: the page follows from the contract, and `ui.yaml` holds only the differences. The other boxes apply where the application brings a page of its own.
4. **Are you starting an Angular application, or is one sorted by components, services and models?** Adopt `arch-angular-feature-application` for feature folders with one public door each, a check in the build, and a starter that talks to `arch-modular-spring-service`.
