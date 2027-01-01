---
id: concept-modular-ui-state-boundaries
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,app,web,ui}/**"
summary: >-
  Unidirectional frontend feature boundary separating pure view-model state
  transitions from async API transport adapters and DOM presentation components.
tags:
  - software-engineering
  - frontend-architecture
  - state-management
  - view-model
  - typescript
category: frontend-architecture
when_to_use:
  - "Web applications and UI widgets managing loading, error, optimistic, and filtered view states"
  - "Frontend codebases where business formatting and state transitions must be unit-tested without browser DOM mocks"
when_not_to_use:
  - "Purely static content pages with zero interactive state or client-side data fetching"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-readable-code-and-naming
  conflicts_with: []
---

# Modular UI State and Server-Data Feature Boundaries

This Product Box governs frontend component and state architecture using unidirectional feature boundaries: pure discriminated-union state reducers and view-model selectors live in framework-agnostic TypeScript modules (`*.state.ts`), isolated from async HTTP adapters and thin DOM/JSX views. It ships `files/ui-feature-boundary.starter.ts` and complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| UI state transitions and derived view models run in sub-millisecond Node unit tests without headless browsers | Adds a small pure `*.state.ts` module per interactive feature rather than inlining logic in JSX |
| Discriminated-union async states (`idle`, `loading`, `loaded`, `failed`) eliminate impossible boolean flag combinations | Requires explicit event dispatch mapping at the view boundary |

## Structural Datasheet

```mermaid
flowchart LR
  Adapter["Async API / Storage Effect Adapter"] -- "Typed Domain Events" --> Reducer["Pure State & View-Model Module (*.state.ts)"]
  Reducer -- "Immutable ViewModel" --> View["Thin Declarative UI Component (Zero Raw Fetch)"]
  View -- "User Intent Events" --> Reducer
```

## Mandatory Agent Rules

1. **Model Async UI State as Discriminated Unions:** State models MUST NOT combine independent `isLoading`, `isError`, and `data` booleans that permit impossible states; represent async view lifecycle explicitly as `{ status: "idle" | "loading" | "loaded" | "failed" }` discriminated unions.
2. **Ban Direct `fetch` and Storage Mutation Inside Presentational Views:** Presentational UI components MUST render props/view-models and emit user intent callbacks only; place `fetch`, WebSocket, and `localStorage` calls in dedicated boundary adapters.
3. **Keep Derived Filtering, Sorting, and Formatting Pure:** Selectors MUST implement search filtering, sorting, pagination, and currency/date presentation as pure deterministic functions taking `(state, filterCriteria)` so they execute under fast unit tests.
4. **Co-Locate Feature State, Selectors, and View Under One Feature Folder:** Frontend code SHOULD organize modules by business feature (`features/<feature-name>/`) rather than global technical dump folders (`components/` with 200 unrelated files), and MUST NOT import cross-feature private state.

## DO and DON'T Examples

### DO: Discriminated-Union State + Pure View-Model Selector

```ts
export type CatalogLoadState<TItem> =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | { readonly status: "loaded"; readonly items: readonly TItem[] }
  | { readonly status: "failed"; readonly reason: string };
```

### DON'T: Impossible Boolean Soup and Raw `fetch` Inside Render Logic

```ts
// Prohibited: overlapping boolean flags and network side effects inside view code
let isLoading = true;
let hasError = true; // Impossible simultaneous state!
```
