---
description: "Adds health, OpenTelemetry and a first Grafana overview to a Spring Boot service, new or existing."
---

# Adding the Operations View

The box builds on `concept-spring-test-levels`.

## A Service From the Starter

1. Copy `files/operations/` to the root of the repository and `files/backend/src/` over the backend.
2. Add `files/backend/operations-dependencies.xml` to the dependencies, and `files/backend/operations.yaml` to `application.yaml`.
3. Add `TestTelemetry.class` to the list in `TestApplication`.
4. With `concept-oidc-browser-sign-in`, copy `files/with-sign-in/` too, and import `TestSignIn.class` in `StartOverviewTest`.
5. Run `./mvnw --batch-mode verify`, then `./mvnw spring-boot:test-run`. The log names the address of Grafana. The first point appears after one minute, the first line after three.

## Production

| Variable | Value |
| :--- | :--- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Address of the collector, such as `http://collector:4318` |
| `OTEL_SERVICE_NAME` | Name of the service, when it differs from `spring.application.name` |
| `LOGGING_STRUCTURED_FORMAT_CONSOLE` | `ecs` |
| `MANAGEMENT_TRACING_SAMPLING_PROBABILITY` | Share of the requests with a trace, `0.1` by default |

Without a collector, set `MANAGEMENT_OTLP_METRICS_EXPORT_ENABLED` to `false`. Import `operations/start-overview.json` into Grafana, by provisioning if you can.

## A Service That Exists

1. Look at `management.endpoints.web.exposure.include` first. Close what the public can reach today.
2. Move health to port 8081 together with the settings of the platform, in one release.
3. Go through the uses of `log.error`, and lower those that nobody acts on. The chart of errors is useless before that.
4. A service with a Prometheus registry may keep it. Its measurements end in `_seconds`, not in `_milliseconds`, so change the overview.
