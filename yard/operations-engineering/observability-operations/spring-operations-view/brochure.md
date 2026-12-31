---
id: brochure-spring-operations-view
type: brochure
status: active
item_id: concept-spring-operations-view
tagline: "Six charts that answer the first questions when something seems wrong."
headline: "Know it before the customer calls."
summary: "Human product brochure for concept-spring-operations-view: health, measurements, traces and a first Grafana overview for Spring Boot."
target_audience:
  - "Java & Spring Boot Teams"
  - "Operations Teams"
  - "Product Owners"
highlights:
  - "One overview: use, failures, duration, database, memory and errors"
  - "The same view on each developer's computer, started with the service"
  - "A test that notices when a chart would stay empty"
tags:
  - brochure
  - operations-engineering
  - observability
  - java
---

# Operations View for Spring Boot — Product Showcase

## Executive Pitch

A new service often goes live with a log file and hope. The first dashboard is built after the first outage, in a hurry. This box brings the view along from the start: six charts, each with a sentence that says what to do when the line rises. Developers see the same charts while they build.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **First Sign of a Fault** | A call from a customer | A line in the overview |
| **From Chart to Cause** | Search through log files | From the slow endpoint to its trace |
| **Empty Chart** | Looks like a quiet day | Fails the build |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** what may be measured and logged, and what never leaves the service.
- **Starter (`files/`):** settings, the overview for Grafana, a Grafana for your computer, and the test.
- **Guide (`adoption/`):** how to connect your collector, and what to look at first.

## Adoption Impact

- **You bring the collector:** any product that takes OpenTelemetry works.
- **No alarm included:** agree on limits with the people who will be woken up.
