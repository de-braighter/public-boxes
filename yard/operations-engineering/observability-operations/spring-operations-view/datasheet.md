---
id: concept-spring-operations-view
type: concept
status: active
version: "1.0.0"
scope: "{backend,operations}/**"
summary: >-
  Health on a port of its own, measurements and traces over OpenTelemetry, and
  one Grafana overview for Spring Boot that a test keeps true to the service.
tags:
  - operations-engineering
  - observability
  - spring-boot
  - actuator
  - opentelemetry
  - grafana
category: observability-operations
adoption:
  tier: ai-guided
  guide: adoption/add-operations-view.md
  why_not_deterministic: "The collector, the platform and the limits that matter differ per team."
when_to_use:
  - "Spring Boot services that run in production, or soon will"
  - "Teams that learn from their customers that something is broken"
when_not_to_use:
  - "Services on a platform that already measures them with an agent, such as Dynatrace or Datadog"
  - "Spring Boot below 4.0, which has no starter for OpenTelemetry"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
  allowed_packages:
    - org.springframework.boot:spring-boot-starter-actuator
    - org.springframework.boot:spring-boot-starter-opentelemetry
    - org.testcontainers:testcontainers-grafana
  min_team_size: 1
  requires:
    - concept-container-health-and-graceful-shutdown
    - concept-opentelemetry-structured-telemetry
  provides:
    - service-telemetry
  requires_capabilities:
    - test-levels
  conflicts_with: []
---

# Operations View for Spring Boot

This product box shows how a Spring Boot service is doing. It fits the rules of [Structured Telemetry](../opentelemetry-structured-telemetry/datasheet.md) and [Container Health](../container-health-and-graceful-shutdown/datasheet.md) to Spring Boot. The overview holds six charts for the first minutes of a fault. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Each developer has the same overview on the computer as in production | The container with Grafana takes about 4 GB on disk |
| Any collector that speaks OpenTelemetry works, set by one variable | Someone must run a collector and a Grafana in production |
| A renamed measurement fails the build instead of emptying a chart | The test knows names, not whether a limit makes sense |

## Structural Datasheet

```mermaid
flowchart LR
  Platform["Platform"] -- "8081 /actuator/health/liveness and /readiness" --> Service["Spring Boot"]
  Service -- "OTEL_EXPORTER_OTLP_ENDPOINT" --> Collector["OpenTelemetry collector"]
  Collector --> Grafana["Grafana: start-overview.json"]
  Build["mvn verify"] --> Test["StartOverviewTest: every measurement of the overview exists"]
```

```text
backend/src/main/resources/application.yaml               # with operations.yaml of this box
backend/src/test/java/example/shop/TestTelemetry.java     # Grafana on your computer
backend/src/test/java/example/shop/operations/StartOverviewTest.java
backend/src/main/java/example/shop/identity/internal/HealthSecurityConfiguration.java  # only with the sign-in box
operations/start-overview.json
```

## Mandatory Agent Rules

1. **Health on Its Own Port:** Actuator MUST stay on port 8081, and the proxy for the public MUST NOT lead there. Only `health` MUST be exposed. An endpoint such as `env` or `heapdump` MUST NOT be added.
2. **Alive Is Not Ready:** The platform MUST use `/actuator/health/liveness` to restart and `/actuator/health/readiness` to send requests. A check of the database MUST NOT join the group `liveness`.
3. **Measure by Pattern:** A tag of a measurement MUST come from a small fixed set, such as the path pattern of an endpoint. A key of a person or an order MUST NOT be a tag.
4. **No Personal Data in Logs and Traces:** Names, addresses and tokens MUST NOT be logged or set on a trace. The key of a record is enough to find it.
5. **An Error Needs a Person:** `log.error` MUST mean that someone has to act. A refused order or a wrong input MUST NOT be logged as an error.
6. **Change Chart and Measurement Together:** A new chart MUST name the service with `service_name="$service"`, and MUST carry a description that says what to do when it rises.
7. **Keep the Overview Small:** Agents MUST NOT add a seventh chart without the yes of a person. Details belong in a second overview.
8. **One Line per Event:** In production `LOGGING_STRUCTURED_FORMAT_CONSOLE` MUST be `ecs`, so that each line is JSON with the key of its trace.

## DO and DON'T Examples

### DO: Count Business Events by a Fixed Tag

```java
meterRegistry.counter("orders.refused", "reason", "unknown-product").increment();
```

### DON'T: Tag by Key or Open Actuator

```java
meterRegistry.counter("orders.placed", "customer", customerKey).increment(); // VIOLATION: one series per customer
```

```yaml
management.endpoints.web.exposure.include: "*" # VIOLATION: shows settings and a dump of the memory
```
