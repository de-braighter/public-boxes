---
id: arch-declarative-hexagon-weave
type: architecture
status: active
version: "1.2.2"
releases:
  - version: "1.2.2"
    from_version: "1.2.1"
    policy: optional
    tier: no-op
  - version: "1.2.1"
    from_version: "1.2.0"
    policy: optional
    tier: no-op
  - version: "1.2.0"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{weave,src}/**"
summary: >-
  Contract-and-weave hexagonal architecture assembling OpenAPI, AsyncAPI, and
  declarative rules into self-describing elementary and composite hexagons with
  deviation-only hooks and isolated per-part stores.
tags:
  - application-architecture
  - declarative-hexagon
  - hexagonal
  - weave
  - openapi
  - asyncapi
category: application-architecture
when_to_use:
  - "Domain services, backends of design tools, and hosted packages whose CRUD, state transitions, message routing, and invariants derive directly from OpenAPI, AsyncAPI, and rules contracts"
  - "Browser-plus-Node workbenches executing identical hexagonal contract verification and in-memory dry-run flows on client and server"
when_not_to_use:
  - "Low-level stream processing, binary protocol engines, or compilers without resource or event contracts"
  - "Single-command local CLI utilities without HTTP, MCP, persistence, or message boundaries"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks:
    - typescript-node
    - java
  allowed_packages:
    - "@de-braighter/hexagon-chunks"
    - "@de-braighter/hexagon-core"
    - "@de-braighter/hexagon-documents"
    - "@de-braighter/hexagon-documents-html"
    - "@de-braighter/hexagon-documents-office"
    - "@de-braighter/hexagon-files"
    - "@de-braighter/hexagon-flow"
    - "@de-braighter/hexagon-mcp"
    - "@de-braighter/hexagon-messages"
    - "@de-braighter/hexagon-nats"
    - "@de-braighter/hexagon-rest"
    - "@de-braighter/hexagon-rules"
    - "@de-braighter/hexagon-schemas"
    - "@de-braighter/hexagon-security"
    - "@de-braighter/hexagon-sql"
    - "@de-braighter/hexagon-start"
    - "@de-braighter/hexagon-ui"
    - "@jitl/quickjs-asmjs-mjs-release-sync"
    - "@types/node"
    - "@types/pg"
    - ajv
    - ajv-draft-04
    - esbuild
    - jose
    - pg
    - quickjs-emscripten-core
    - sucrase
    - typescript
    - yaml
  min_team_size: 1
  requires:
    - concept-readable-code-and-naming
  conflicts_with: []
---

# Declarative Hexagon Weave Architecture (`*agon` Construct Model and `weave.yaml` Packages)

Conventional layered or port-per-method services duplicate controllers, DTO mappers, CRUD services, repositories, and contract tests across every domain entity. `arch-declarative-hexagon-weave` replaces repetitive plumbing with a single generic runtime engine (`@de-braighter/hexagon-*` on Node.js and JVM) driven by `openapi.yaml`, `asyncapi.yaml`, `rules.yaml`, `migrations.yaml`, and `weave.yaml`. Domain schemas (`Datagon`), pure boundary contracts (`Contractagon`), declarative `Crudagon Configs` parameterizing the single `crudagon<T>` engine, custom domain hexagons, and vertical composite assemblies (`Compagon` guarded by an internal `Gateagon` and `sign-in` part) package cleanly for native `hexagonOf()` execution. This datasheet complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero-code CRUD (`crudagon<T>`), filtering, sorting, paging, state transitions (`act?`), REST, and `/mcp` doors directly from OpenAPI 3.0/3.1 and `weave.yaml` | Requires strict OpenAPI, AsyncAPI, and `migrations.yaml` schema discipline because `hexagonOf()` fails fast when contracts diverge |
| Strict `Compagon` encapsulation (`parts`, `at`, `hide`, `set`, `contract: true`, `implements`) with `Gateagon` call gating and per-part store isolation | Custom multi-step domain algorithms still belong in typed `usecase.*` hook modules (`hooks.ts`) rather than YAML |
| Deployable self-contained packages (`package.yaml` + `weave.yaml` + `migrations.yaml` + `hooks.ts` + `page/`) run identically on a package host, in Node.js, and in browser dry-runs | Teams must keep runtime state strictly inside declared stores rather than ad-hoc local filesystem files |

## Structural Datasheet

```mermaid
flowchart LR
  AdaptersIn["Driving In-Adapters (rest-adapter + mcp-adapter)"] --> CallsPin["Single Calls In-Port Pin"]
  CallsPin --> Gateagon["Compagon Gateagon (auth + hide: + at: route)"]
  Gateagon --> SignIn["sign-in System Part"]
  Gateagon --> Parts["Crudagon Configs (generic Crudagon) & Custom Hexagons"]
  SignIn --> IdentityOut["Driven Identity Adapter (OIDC / persons.yaml)"]
  Parts --> DrivenOut["Driven Out-Adapters (config + store + broker)"]
```

| Construct / Artifact | Canonical Location | Responsibility |
| :--- | :--- | :--- |
| **`Datagon`** | `openapi.yaml#/components/schemas/<Name>` | Passive entity schema implementing `domain-entity<ID>` (`id` readOnly, `additionalProperties: false`) |
| **`Contractagon`** | `weave/<contract-id>/weave.yaml` (`contract: true`) | Pure boundary contract exposing covariant offered Lollies (`●`) and optional default no-op event hooks (`0` open places) |
| **`Crudagon Config`** | `weave/<slug>/{weave,openapi,asyncapi,rules}.yaml` | Declarative YAML configuration driving the single generic `crudagon<T>` (`in-port<T> -> crud-usecase<T> -> config/store/event-out`) |
| **`Compagon` & `Gateagon`** | `weave/<compagon-id>/weave.yaml` (`parts`, `hide`, `set`) | Composes stacked parts + `sign-in` behind a `Gateagon` (`auth`, `hide:`, `at:`), docking all driving/driven adapters on the outer frame |
| **Deployable Package** | `{package,weave,openapi,asyncapi,ui,migrations}.yaml`, `hooks.ts`, `page/` | Self-contained deployable unit booted directly via `hexagonOf()` without custom startup wrappers or disk persistence |

## Mandatory Agent Rules

1. **Parameterize `crudagon<T>` Declaratively, Program Only Deviations:** Standard CRUD (`list`, `create`, `read`, `update`, `delete`), search parameters, paging, declarative state transitions (`actions`), and lifecycle/action event emission (`send`) MUST be configured via `openapi.yaml`, `asyncapi.yaml`, `rules.yaml`, and `weave.yaml`. Handwritten code MUST exist only in `hooks.ts` for genuine domain deviations attached at supported `usecase.*` hook points.
2. **Strict Boundary Directionality, `hide:` Encapsulation, and Store Isolation:** Every hexagon and `Compagon` MUST expose In-Ports (`●` Lollies, N:1 driving adapter fan-in) exclusively on its left boundary and Out-Ports (`)` Sockets, 1:1 driven adapter bindings) exclusively on its right boundary. Pure `Contractagon` declarations (`contract: true`) MUST NOT declare driven Needs, and `Compagon` assemblies MUST isolate persistence per part (`<part>.store`) while sealing private internal calls and events via `hide:`.
3. **Fail-Fast Conformance (`applicationOf` + `raiseClaims` + `describeApplication` + `breaksOf`):** Every Node.js bootstrap, package builder, and browser verifier MUST validate the full weave graph (`weave.schema.json`, OpenAPI 3.0/3.1, `migrations.yaml` column parity, path-claim disjointness, `implements` subtyping via `breaksOf`, and `rules.yaml` compilation) before serving traffic or exporting a package.
4. **Native `hexagonOf()` Package Compliance and Pure Store Persistence:** Deployable applications MUST ship a complete root package (`package.yaml`, `weave.yaml`, `migrations.yaml`, optional `hooks.ts`, `ui.yaml`, and CSP-clean `page/`) bootable via standard `hexagonOf()` (`@de-braighter/hexagon-start`) with `SignIn` role protection, storing all mutable application and published-package state in database stores rather than local filesystem files.
5. **Synchronized Lockfiles and Deterministic Browser Bundles:** Repositories adopting `arch-declarative-hexagon-weave` on `typescript-node` MUST keep `package.json` and `package-lock.json` (`npm ci` clean) synchronized with pinned `@de-braighter/hexagon-*` tarballs and bundle browser dry-run engines deterministically via `esbuild` without runtime `eval` or shell execution. A browser dry run that executes `hooks.ts` MUST run it in an isolated engine with a time and memory limit (`quickjs-emscripten-core`), never in the page itself.

## DO and DON'T Examples

### DO: Configure `crudagon<T>` Declaratively and Seal Internal `Compagon` Channels

```yaml
# weave/package-registry/weave.yaml (Crudagon Config)
openapi: openapi.yaml
asyncapi: asyncapi.yaml

resources:
  /api/workspaces:
    table: workspaces
  /api/composites:
    table: composites
    state: status
    actions:
      publish: { from: draft, to: published }
    hooks:
      usecase.beforeCreate: verifyCompositeWeave
    send:
      publish: registry.weave-published
```

### DON'T: Re-Implement Per-Entity CRUD Engines, Leak Adapters Into Contracts, or Mutate Disk State

```ts
// VIOLATION: writing custom per-entity CRUD controllers, bypassing stores with fs.writeFileSync, or sharing tables
import fs from "node:fs";
export class WorkspacesCrudController {
  saveWorkspace(payload: unknown) {
    fs.writeFileSync("./data/workspaces.json", JSON.stringify(payload));
  }
}
```
