---
id: brochure-container-health-and-graceful-shutdown
type: brochure
status: active
item_id: concept-container-health-and-graceful-shutdown
tagline: "Zero-drop rolling deployments with split /healthz & /readyz probes and SIGTERM draining."
headline: "Eliminate 502 deployment blips and cascading pod-restart storms across your fleet."
summary: "Human product brochure for concept-container-health-and-graceful-shutdown covering liveness/readiness separation, SIGTERM draining, and non-root containers."
target_audience:
  - "Kubernetes & Cloud Platform Leads"
  - "Site Reliability Engineers"
  - "Backend Service Owners"
highlights:
  - "Separates /healthz liveness from /readyz readiness to stop cascading restart loops"
  - "Drains in-flight HTTP requests and connection pools cleanly on SIGTERM"
  - "Ships a ready-to-wire TypeScript graceful-shutdown coordinator starter"
tags:
  - brochure
  - operations-engineering
  - containers
  - reliability
---

# Container Health Probes and Graceful Shutdown — Product Showcase

## Executive Pitch

Why do customers see sporadic `502 Bad Gateway` errors every time a team ships to production? Almost always because container entrypoints swallow `SIGTERM` or `/healthz` probes hammer downstream databases and trigger cascading restart storms. `concept-container-health-and-graceful-shutdown` gives every containerized service rock-solid liveness/readiness separation and zero-drop `SIGTERM` draining.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Rolling Deployments** | Abrupt container termination severs active customer HTTP requests | `/readyz` flips to `503` immediately while `server.close()` drains active work |
| **Dependency Slowdowns** | `/healthz` DB check fails and restarts healthy pods in a death spiral | Lightweight `/healthz` keeps pods alive while `/readyz` pauses ingress safely |
| **Container Hardening** | Root containers running `npm start` that never forward `SIGTERM` | Non-root `USER` + exec-form `ENTRYPOINT` delivering signals directly |

## What Is Inside the Box

- **Normative Lifecycle Datasheet (`datasheet.md`):** Probe separation, bounded drain timeouts, and Dockerfile PID-1 signal rules.
- **Starter Coordinator (`files/graceful-shutdown.starter.ts`):** Pure TypeScript readiness state + `http.Server` drain orchestrator.

## Adoption Impact

- **Invisible Production Deployments:** Deploy dozens of times a day with zero dropped customer requests.
- **Higher Fleet Availability:** Prevents transient downstream blips from escalating into cluster-wide outages.
