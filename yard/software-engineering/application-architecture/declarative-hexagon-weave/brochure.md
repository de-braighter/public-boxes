---
id: brochure-declarative-hexagon-weave
type: brochure
status: active
item_id: arch-declarative-hexagon-weave
tagline: "Assemble Datagons, Contractagons, Crudagon Configs, and Compagons into deployable packages."
headline: "Delete 90% of CRUD, messaging, and wiring boilerplate while keeping strict hexagonal boundaries across package hosts, Node.js, and the browser."
summary: >-
  Human product brochure for arch-declarative-hexagon-weave highlighting the
  *agon construct model, single generic crudagon<T> engine, Gateagon composite
  encapsulation, and deployable hexagonOf() packages.
target_audience:
  - "Principal & Staff Software Architects"
  - "AI-First Platform & Domain Tool Teams"
  - "Full-Stack TypeScript & Java Product Engineers"
highlights:
  - "Parameterizes one generic crudagon<T> runtime engine via declarative YAML Crudagon Configs for CRUD, state actions, rules, REST, and /mcp tools"
  - "Separates passive Datagons (domain-entity<ID>) and pure Contractagons (contract: true) from Compagons guarded by an internal Gateagon and sign-in part"
  - "Exports immutable versioned packages (package.yaml, weave.yaml, migrations.yaml, hooks.ts, page/) that boot natively via hexagonOf()"
  - "Executes the exact same @de-braighter/hexagon-* verification, rule, and flow engine in Node.js servers and in-browser 03 Dry Run sandboxes"
tags:
  - brochure
  - software-engineering
  - application-architecture
  - declarative-hexagon
  - weave
---

# Declarative Hexagon Weave Architecture — Product Showcase

## Executive Pitch

Teams building modular domain systems and interactive tools pay a heavy tax when every resource requires its own controller, service, repository, event listener, and glue layer. `arch-declarative-hexagon-weave` turns contracts into executable packages: `Datagons` define domain entities, `Contractagons` define pure outer guarantees, a single generic `crudagon<T>` engine executes declarative `Crudagon Configs`, and `Compagons` stack parts behind an internal `Gateagon` (`auth`, `hide:`, `at:`) with all driving and driven adapters docked cleanly on the outer frame.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Adding a Domain Resource** | 180+ lines of copied CRUD controller, service, repository, and mapper classes | 1 `Crudagon Config` entry (`/api/workspaces: { table: workspaces }`) parameterizing `crudagon<T>` |
| **Composing Bounded Contexts** | Ad-hoc DI glue, duplicated HTTP/MCP auth checks, and shared mutable tables | Vertical `Compagon` with internal `Gateagon` + `sign-in`, per-part store isolation, and `hide:` encapsulation |
| **Runtime Packaging** | Custom bespoke server scripts and local filesystem state that fail in managed hosts | Standard `package.yaml` + `migrations.yaml` + `hooks.ts` + `page/` booting directly via `hexagonOf()` |
| **Human + AI Access** | Separate codebases and auth rules for REST APIs and AI agent tools | N:1 `rest-adapter` and `mcp-adapter` fanning into the same `Calls` In-Port pin |

## What Is Inside the Box

- **Normative Architecture Datasheet (`datasheet.md`):** Five RFC 2119 rules governing declarative `crudagon<T>` parameterization, strict left/right boundary directionality (`●` In-Ports left, `)` Out-Ports right) and `hide:` sealing, startup `breaksOf` conformance, native `hexagonOf()` packaging, and synchronized lockfiles.
- **Authorized `@de-braighter/hexagon-*` Runtime Suite:** Price-tag package authorization for `hexagon-core`, `hexagon-rules`, `hexagon-flow`, `hexagon-messages`, `hexagon-rest`, `hexagon-mcp`, `hexagon-security`, `hexagon-sql`, `hexagon-start`, `hexagon-ui`, `hexagon-chunks`, and since 1.1.0 the packages that Declarative Hexagon 0.2 added: `hexagon-schemas`, `hexagon-files`, `hexagon-nats`, `hexagon-documents`, `hexagon-documents-html`, and `hexagon-documents-office`. Since 1.2.0 it also authorizes `quickjs-emscripten-core`, `@jitl/quickjs-asmjs-mjs-release-sync`, and `sucrase`, with which a browser dry run executes `hooks.ts` in isolation.

## Adoption Impact

- **10x Smaller Code Footprint:** Keeps domain packages focused on domain contracts, visual `*agon` modeling, and rare `usecase.*` deviation hooks.
- **One Package for Every Host:** Exports versioned packages ready to upload and run on any host that boots them by `hexagonOf()`.
