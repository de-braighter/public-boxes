---
id: concept-opentelemetry-structured-telemetry
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/**"
summary: >-
  Structured JSON logging correlated with W3C TraceContext (trace_id, span_id)
  and bounded-cardinality OpenTelemetry RED service metrics.
tags:
  - operations-engineering
  - observability
  - opentelemetry
  - logging
  - tracing
category: observability-operations
when_to_use:
  - "Production HTTP services, event workers, and distributed pipelines requiring fast incident root-cause correlation"
  - "Teams standardizing log schemas and trace propagation across Node.js, Python, and Go microservices"
when_not_to_use:
  - "Stdio MCP servers where stdout is reserved exclusively for JSON-RPC protocol frames (route diagnostics to stderr)"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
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

# OpenTelemetry Trace-Correlated Structured Logging and RED Metrics

Free-form interpolated log strings (`console.log("Failed order " + id)`) are unqueryable at scale and impossible to stitch across microservice hops. This Product Box standardizes single-line JSON log records carrying W3C TraceContext identifiers (`trace_id`, `span_id`), stable `event` names, and bounded-cardinality RED (Rate, Errors, Duration) metrics (`files/structured-logger.starter.ts`). It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Instant one-click jump from an alert metric to the exact distributed trace and JSON log lines | Local terminal output is raw JSON unless piped through a developer pretty-printer |
| Low-cardinality metric label discipline prevents Prometheus/OTLP time-series explosions | Dynamic IDs (`user_id`, `order_id`) must go into log/span attributes, never metric labels |
| W3C `traceparent` propagation works natively across TypeScript, Python, and Go services | Requires forwarding incoming `traceparent` headers onto outbound HTTP/RPC calls |

## Structural Datasheet

```mermaid
flowchart LR
  Ingress["Inbound Request (W3C traceparent)"] --> Context["Trace Context (trace_id + span_id)"]
  Context --> JsonLog["Single-Line JSON Log (timestamp, level, service, event, trace_id)"]
  Context --> RedMetrics["RED Metrics (Low-Cardinality route + status_class Labels)"]
```

## Mandatory Agent Rules

1. **Emit Single-Line Structured JSON Logs Only:** Every production log record MUST serialize as one newline-delimited JSON object containing `timestamp` (ISO-8601), `level`, `service`, `event` (stable dot-separated identifier), and structured `attributes` — never interpolate dynamic variables into message strings.
2. **Propagate and Attach W3C `trace_id` and `span_id`:** Services MUST extract W3C `traceparent` (`00-<traceId>-<spanId>-<flags>`) on inbound requests, attach `trace_id` and `span_id` to every log record, and forward `traceparent` on outbound calls.
3. **Keep Metric Labels Strictly Low-Cardinality:** Services MUST label RED counters and histograms only with bounded dimensions (`route_template` like `/v1/orders/:id`, `method`, `status_class`) and MUST NOT put `user_id`, `order_id`, or raw URLs in metric labels.
4. **Keep `stdout` Pure on Stdio Protocol Servers:** On `stdio` MCP processes, loggers MUST emit structured JSON logs exclusively to `process.stderr`.

## DO and DON'T Examples

### DO: Emit Trace-Correlated Structured JSON With Stable Event Keys

```ts
logger.error("payment.capture.failed", {
  traceId: traceContext.traceId,
  orderId: order.id,
  gatewayCode: gatewayError.code,
});
```

### DON'T: Put High-Cardinality Entity IDs Into Metric Labels or Concatenate Log Text

```ts
// Prohibited: creates millions of unique time series and crashes metrics backends!
httpCounter.inc({ path: `/orders/${order.id}`, user_id: user.id });
```
