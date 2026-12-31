---
description: "Initial 0-to-latest adoption playbook for refactoring layered or greenfield services to three-zone single-operation Ports and Adapters."
---

# Adopting `arch-ports-and-adapters`

Follow these four incremental steps to adopt three-zone single-operation Hexagonal Architecture across TypeScript, Java, C#, Python, Go, or Rust without a big-bang rewrite:

## 1. Register Receipt and Prerequisites

Add `arch-ports-and-adapters@1.1.1` (plus `concept-readable-code-and-naming` and a box that provides `architecture-tests`: `concept-architectural-fitness-functions` for TypeScript, `concept-archunit-boundary-tests` for Java) to your repository's `adopted` receipt in `specyard.yaml` (replacing `arch-shared-core-adapters` if migrating from a tool layout to a full service hexagon).

## 2. Diagnose Existing Layer Leaks and God Services in `--dry-run` Mode

Save `adoption/scan-hexagon-boundaries.mjs` from `get_adoption_kit` to a scratch file and scan your source tree without modifying any files. Without `--dir` it reads `src` and the `src` of each folder directly below the root, such as `backend/src`:

```bash
node scan-hexagon-boundaries.mjs --dir ./src --dry-run
```

Triage the JSON findings in this order:
- **`core-infrastructure-leak` / `outbound-port-extraction-candidate`:** ORM, SQL, HTTP, gRPC, or `process.env` references inside business modules that belong behind a single-operation `port/out/*OutPort` and `BiDirectionalMapper<Domain, Infra>`.
- **`isp-multi-operation-split-candidate`:** Multi-method services or repositories with `> 3` operations to split into focused `Create`, `Read`, `Update`, `Delete`, `Search`, and `Apply` contracts.
- **`core-adapter-dependency`:** A class of `domain/` or `port/` that imports an adapter; turn the dependency around with an `OutPort`.
- **`cross-adapter-shortcut`:** Direct `adapter/in -> adapter/out` imports bypassing `port/in/*UseCase`.

## 3. Extract the Three Zones Slice by Slice

1. **Establish `domain/model/` and `port/{in,out}/`:** Copy the base contracts (`CreateUseCase`, `ReadUseCase`, `ReadOutPort`, `BiDirectionalMapper`, `SearchRequest`, `SearchResponse`, and semantic domain errors) from `files/ports-and-adapters.starter.ts` or `files/PortsAndAdaptersStarter.java`.
2. **Isolate Persistence and Wire Models:** Move ORM entities (`*JpaEntity` / SQL rows) into `adapter/out/<tech>/` with `BiDirectionalMapper<Domain, Infra>` (`Left = Domain`, `Right = Infrastructure`), and centralize HTTP Problem Details / gRPC `Status` translation inside `adapter/in/<tech>/`.
3. **Eliminate Pass-Through Boilerplate (Optional):** Generate delegation from a typed contract, so that pure CRUD delegation services and `toRight -> save -> toLeft` adapters require zero hand-written classes.

## 4. Lock In Boundaries With Fitness and Contract Tests

Copy `files/hexagon-boundary-fitness.template.test.ts` and `files/port-contract.template.test.ts` into `tests/` (Java: `files/HexagonBoundaryTest.java` of `concept-archunit-boundary-tests` into `src/test/java`, then `mvn test`), then verify:

```bash
npm test
npm run validate
```
