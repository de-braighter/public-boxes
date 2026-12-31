---
id: arch-angular-feature-application
type: architecture
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/app/**"
summary: >-
  An Angular application of feature folders: each feature shows its index.ts,
  hides the rest, loads by its route, and a script checks it on every build.
tags:
  - software-engineering
  - frontend
  - architecture
  - angular
  - typescript
category: frontend-application-architecture
adoption:
  tier: ai-guided
  guide: adoption/start-or-migrate.md
  why_not_deterministic: "Which pages and services form a feature is a decision about the domain, not a mechanical move of files."
when_to_use:
  - "New Angular applications that talk to an HTTP backend"
  - "Angular applications sorted by components, services and models, where every change touches all folders"
when_not_to_use:
  - "Libraries of components without pages"
  - "Pages that Declarative Hexagon derives from a contract"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-angular
  allowed_packages:
    - "@angular/common"
    - "@angular/compiler"
    - "@angular/core"
    - "@angular/forms"
    - "@angular/platform-browser"
    - "@angular/router"
    - rxjs
    - tslib
  min_team_size: 1
  requires: []
  provides:
    - module-boundaries
  requires_capabilities: []
  conflicts_with: []
---

# Angular Application of Features

This product box starts an Angular frontend whose folders follow the business areas, like the modules of the backend. A script without packages fails the build when a feature reaches into another. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A change of one business area stays in one folder | The team must agree on the features |
| Each page loads only when a person opens it | A few lines per feature for `index.ts` and its route |
| The check needs no package and runs in under a second | It reads relative imports only, so path aliases are refused |

## Structural Datasheet

```mermaid
flowchart LR
  Routes["app.routes.ts"] -- "loadComponent" --> Order["order/index.ts"]
  Order --> Page["OrderPage"]
  Page --> Gateway["OrderGateway: POST /api/orders"]
  Page -- "index.ts only" --> Catalog["catalog/index.ts"]
  Catalog --> Products["ProductCatalog: GET /api/products"]
```

```text
src/app/
  app.ts, app.config.ts, app.routes.ts   # the frame; features do not import it
  catalog/
    index.ts                             # the public part of the feature
    product.ts, product-catalog.ts       # hidden from other features
  order/
    index.ts
    order-page.ts, order-page.html, order-gateway.ts, order-page.spec.ts
tools/check-feature-boundaries.mjs
proxy.conf.json                          # /api goes to the backend on port 8080
```

## Mandatory Agent Rules

1. **Cut by Business Area:** Each folder directly below `src/app` MUST be named after a business area. Folders such as `components`, `services`, `models` or `shared` MUST NOT stand there.
2. **Import Through `index.ts`:** A feature MUST import another feature only by its folder, such as `'../catalog'`. Two features MUST NOT depend on each other, and none MUST import the frame.
3. **Keep the Check:** `npm run check:boundaries` MUST run in CI. Agents MUST NOT add a path alias or an exception to pass it.
4. **Load by Route:** Each page MUST be loaded by its route with `loadComponent`.
5. **Signals for State:** Components MUST hold state in signals and read data with `httpResource`. A write MUST go through a gateway service that answers an outcome, not through `HttpClient` in a component.
6. **Check Answers at the Door:** Data of the server MUST pass a parser such as `parseProducts` before a component uses it. `concept-contract-code-generation` generates such parsers. A type assertion on an answer MUST NOT stand in for it.
7. **Show Every State:** A page that loads data MUST show loading, failure with another try, and success. A refused write MUST show the `detail` of the problem document (RFC 9457).
8. **Label and Announce:** Each field MUST have a `label`, and its error MUST be tied to it by `aria-describedby`. Outcomes MUST stand in `role="status"` or `role="alert"`.
9. **Test What a Person Sees:** Each page MUST have a test that acts on the rendered page and answers its requests with `HttpTestingController`.
10. **Pin the Versions:** The lockfile MUST be committed, and CI MUST install with `npm ci`. The starter was run with Angular 22.3 and Vitest 5.

## DO and DON'T Examples

### DO: Use the Public Part of a Feature

```ts
import { ProductCatalog } from '../catalog';

export class OrderPage {
  protected readonly products = inject(ProductCatalog).products;
}
```

### DON'T: Reach Into a Feature or Trust an Answer

```ts
import { ProductCatalog } from '../catalog/product-catalog'; // VIOLATION: check:boundaries fails

const products = (await response.json()) as Product[];       // VIOLATION: nothing checked the answer
```
