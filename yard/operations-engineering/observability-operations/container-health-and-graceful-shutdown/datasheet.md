---
id: concept-container-health-and-graceful-shutdown
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,Dockerfile,deploy}/**"
summary: >-
  Production container lifecycle standard separating /healthz liveness from
  /readyz readiness, draining in-flight work on SIGTERM, and running non-root.
tags:
  - operations-engineering
  - observability
  - containers
  - healthcheck
  - graceful-shutdown
category: observability-operations
when_to_use:
  - "Long-running HTTP APIs, central MCP servers, and queue workers deployed in Docker, Kubernetes, ECS, or Cloud Run"
  - "Services requiring zero dropped in-flight customer requests during rolling container deployments"
when_not_to_use:
  - "Short-lived local CLI commands that execute synchronously and exit immediately"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Container Liveness/Readiness Probes and Graceful SIGTERM Shutdown

Two classic operational bugs cause `502 Bad Gateway` blips on every deployment: coupling `/healthz` liveness probes to downstream databases (triggering cascading pod restart storms during a brief DB hiccup), and ignoring `SIGTERM` so in-flight HTTP requests or DB commits are severed mid-stream. This Product Box enforces split `/healthz` vs. `/readyz` probes, deterministic `SIGTERM` draining (`files/graceful-shutdown.starter.ts`), and non-root PID-1 signal delivery. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero dropped in-flight requests during Kubernetes, ECS, or Docker rolling restarts | Shutdown sequences must respect orchestrator `terminationGracePeriodSeconds` budgets |
| Decoupled `/healthz` vs. `/readyz` prevents cascading restart storms when a downstream dependency slows down | Load balancers and manifests must configure two distinct probe paths |
| Direct `exec`-form `ENTRYPOINT ["node", ...]` delivers `SIGTERM` cleanly to the non-root process | Shell startup scripts (`ENTRYPOINT "npm start"`) must be eliminated so signals are not swallowed |

## Structural Datasheet

```mermaid
flowchart LR
  Orch["Container Orchestrator"] -- "GET /healthz" --> Live["Process Liveness Only (200 OK)"]
  Orch -- "GET /readyz" --> Ready["Readiness Gate (503 Immediately on SIGTERM)"]
  Orch -- "SIGTERM" --> Drain["Stop New Traffic -> Drain In-Flight HTTP & Pools -> Exit 0"]
```

## Mandatory Agent Rules

1. **Separate `/healthz` (Liveness) From `/readyz` (Readiness):** `/healthz` MUST verify only local event-loop/process health (`200 OK` without calling external databases or APIs); `/readyz` checks critical local readiness and flips immediately to `503 Service Unavailable` the instant `SIGTERM` arrives.
2. **Handle `SIGTERM` and `SIGINT` With Bounded Draining:** On `SIGTERM`, services MUST flip readiness to `false`, stop accepting new connections (`server.close()`), flush in-flight requests and telemetry within a bounded timeout (for example `15s`), close DB pools, and exit `0`.
3. **Use Exec-Form Container Entrypoints Under a Non-Root User:** Container images MUST declare a non-root `USER` and exec-form `ENTRYPOINT ["node", "dist/..."]` (MUST NOT use shell-form `npm start`) so PID 1 receives OS signals directly.

## DO and DON'T Examples

### DO: Flip `/readyz` to `503` Immediately on `SIGTERM` and Drain Before Closing Pools

```ts
process.once("SIGTERM", () => {
  void coordinator.initiateGracefulShutdown();
});
```

### DON'T: Query External Dependencies in `/healthz` or Use `npm start` as Container PID 1

```dockerfile
# Prohibited: npm swallows SIGTERM and /healthz DB checks trigger restart storms!
CMD "npm start"
```
