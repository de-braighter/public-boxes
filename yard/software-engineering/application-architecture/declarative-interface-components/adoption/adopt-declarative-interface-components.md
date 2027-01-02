---
description: "Initial 0-to-latest adoption playbook for collapsing pass-through hexagonal services and adapters into declarative interface components."
---

# Adopting `concept-declarative-interface-components`

Follow these three steps to eliminate repetitive 1:1 pass-through CRUD services and `toRight -> save -> toLeft` adapters while keeping a clean manual escape hatch:

## 1. Authorize Receipt in `specyard.yaml`

Add `concept-declarative-interface-components@1.0.0` alongside `concept-readable-code-and-naming` (and optionally `arch-ports-and-adapters@1.0.0`) on your repository's `adopted` receipt in `specyard.yaml`. Zero external npm, Maven, NuGet, PyPI, Go, or Cargo binaries are required (`allowed_packages: []`).

## 2. Scan for Pass-Through Services and Adapters in `--dry-run` Mode

Save `adoption/scan-passthrough-boilerplate.mjs` from `get_adoption_kit` to a scratch path and inspect your codebase without mutating files:

```bash
node scan-passthrough-boilerplate.mjs --dir ./src --dry-run
```

- **`pure-outport-delegation-service`:** Single-call services forwarding `return outPort.create(entity)` (or unwrapping `readOutPort.read(id)` into `ResourceNotFound`) — collapse into a declarative `@CreateService` / `createDelegationServiceComponent` binding.
- **`map-persist-map-out-adapter`:** Adapters performing only `mapper.toRight(domain) -> repository.save(row) -> mapper.toLeft(saved)` — collapse into a declarative `@JpaCreateAdapter` / `createMappedCreateAdapterComponent` binding.
- **Keep Custom Logic Manual:** Leave any class containing domain validation, branching, or multi-port orchestration as an explicit manual implementation of the exact same port interface.

## 3. Bootstrap the Standalone Proxy Factory and Verify Fail-Fast Startup

Copy `files/interface-component.starter.ts` (TypeScript), `files/InterfaceComponentStarter.java` (Java 21), or the equivalent generic handler constructors (Go/Rust/C#/Python) into your shared foundation package, verify that startup `ClassMetadataValidator` checks run before serving traffic, and run:

```bash
npm test
npm run validate
```
