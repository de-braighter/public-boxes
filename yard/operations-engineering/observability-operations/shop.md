---
id: shop-observability-operations
type: shop
status: active
sector: operations-engineering
scope: "{src,deploy,Dockerfile}/**"
summary: >-
  Specialist shop for trace-correlated structured JSON logging, OpenTelemetry
  RED metrics, liveness/readiness probes, and graceful SIGTERM container draining.
when_to_visit: >-
  When instrumenting production services with structured logs, distributed
  traces, RED metrics, /healthz and /readyz probes, or graceful container shutdown.
when_not_to_visit: >-
  For local user opt-in CLI workflow tracking (`ai-engineering/mcp-servers`),
  disposable test containers (`automated-testing`), or REST schema design (`api-design`).
tags:
  - shop
  - operations-engineering
  - observability
  - opentelemetry
  - containers
---

# Observability and Container Operations Specialist Shop (`operations-engineering/observability-operations`)

Welcome to `operations-engineering/observability-operations`. Production services cannot be operated reliably with unstructured `console.log` text or abrupt container kills during rolling Kubernetes or cloud deployments.

## Advisor Triage Questions

1. **Does the service handle production requests or background jobs that operators troubleshoot under incident pressure?** Adopt `concept-opentelemetry-structured-telemetry` for newline-delimited JSON logs correlated via W3C `trace_id` / `span_id` and low-cardinality RED metrics.
2. **Does the service run inside Docker, Kubernetes, ECS, or cloud container platforms?** Adopt `concept-container-health-and-graceful-shutdown` to separate `/healthz` liveness from `/readyz` dependency readiness and drain in-flight requests cleanly on `SIGTERM`.
3. **Is the service built with Spring Boot?** Adopt `concept-spring-operations-view` for health on a port of its own, measurements and traces over OpenTelemetry, and a first Grafana overview that a test keeps true.
4. **Do the same faults return, or do alerts come without a next step?** Adopt `concept-incident-follow-up`: a report closes only with an issue, a test and an entry in the runbook.
