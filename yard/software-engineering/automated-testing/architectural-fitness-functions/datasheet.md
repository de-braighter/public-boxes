---
id: concept-architectural-fitness-functions
type: concept
status: active
version: "1.2.1"
releases:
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
scope: "{src,tests}/**"
summary: >-
  Executable architectural fitness functions enforcing inward-only core and
  three-zone hexagonal boundaries, module line-count budgets, zero artifact
  drift, and dogfooding.
tags:
  - software-engineering
  - testing
  - fitness-functions
  - architecture
  - hexagonal
  - node-test
category: automated-testing
when_to_use:
  - "Repositories adopting arch-ports-and-adapters (domain, port/{in,out}, adapter/{in,out} or src/modules/{context}/...) or arch-shared-core-adapters (src/core/**)"
  - "AI-assisted codebases enforcing structural budgets (<= 250 lines/file) and zero generated-artifact drift"
when_not_to_use:
  - "Single-file throwaway scripts with no layered module boundaries"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-node-native-testing
  provides:
    - architecture-tests
  conflicts_with: []
---

# Automated Architectural Fitness Functions

This product box turns architectural principles into fast, deterministic `node:test` assertions and native `specyard validate` CI checks — preventing inverted adapter imports inside `src/core/**` or three-zone hexagons (`domain`, `port`, `adapter`), creeping module bloat, and stale compiled artifacts across rapid AI iteration. It ships a copy-ready starter suite (`files/fitness-functions.template.test.ts`) and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero external packages (`allowed_packages: []`); executes in milliseconds inside `node --test` and `specyard validate` | Requires explicit directory discipline (`domain`/`port`/`adapter` or `src/core/**` vs. outer adapters) |
| Catches inverted `domain/port -> adapter` imports, `adapter/in <-> adapter/out` shortcuts, and `> 250`-line bloat before review | Refactoring oversized modules requires splitting cohesive responsibilities into focused files |
| Zero-drift assertions guarantee committed schemas and compiled configs never lag behind source specs | Tests must stay deterministic and free of wall-clock or network flakiness |

## Structural Datasheet

```mermaid
flowchart LR
  Suite["Architectural Fitness Checks (node:test + specyard validate)"] --> Layer["Boundary Fitness: Three-Zone Hexagon (domain/port/adapter) & Core Direction"]
  Suite --> Budget["Budget Fitness: Every Production Source File <= 250 Lines"]
  Suite --> Drift["Drift Fitness: Compiled Outputs Match Disk Byte-for-Byte"]
  Suite --> Dogfood["Dogfood Fitness: Own Validators Pass on Repository Root"]
```

## Mandatory Agent Rules

1. **Enforce Inward-Only Architectural Boundaries:**
   - Repositories adopting `arch-shared-core-adapters` MUST NEVER import outer transport directories (`src/cli/**`, `src/mcp/**`, `src/http/**`) from `src/core/**`.
   - Repositories adopting `arch-ports-and-adapters` (either `src/{domain,port,adapter}/**` or modular `src/modules/{context}/{domain,port,adapter}/**`) MUST enforce `adapter -> port <- domain/service -> domain/model`, zero `adapter/in <-> adapter/out` shortcuts, and zero infrastructure SDK or `process.env` leaks inside `domain/` and `port/`.
2. **Enforce Explicit Module Size Budgets:** Repositories MUST maintain an executable fitness check asserting every production source module stays at or below `250` lines.
3. **Assert Zero Drift on Derived Artifacts:** Any repository generating schemas, compiled agent instructions, or indexes MUST assert in tests that freshly compiled outputs equal committed disk files byte-for-byte.
4. **Dogfood Repository Contracts Against Self:** Whenever a repository defines static validators or schema rules, at least one fitness test MUST run the full validator suite against the repository's own committed workspace.

## DO and DON'T Examples

### DO: Assert Inward-Only Core or Hexagonal Zone Imports in `node:test`

```ts
test("fitness: domain and port zones never import adapters or process.env", async () => {
  const violations = await findForbiddenZoneImports(path.join(repoRoot, "src"));
  assert.deepEqual(violations, []);
});
```

### DON'T: Couple Pure Domain Logic to Transport or Persistence Adapters

```ts
// Prohibited inside domain/service/ or src/core/: inverted dependency on outer adapter!
import { parseCliFlags } from "../../cli/index.ts";
```
