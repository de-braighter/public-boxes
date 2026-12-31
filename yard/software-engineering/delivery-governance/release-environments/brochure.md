---
id: brochure-release-environments
type: brochure
status: active
item_id: concept-release-environments
tagline: "Releasing becomes dull, and going back takes one click."
headline: "The same image in test and production, and a way back that was tried."
summary: "Human product brochure for concept-release-environments: containers, approvals per environment and the way back for Spring Boot with Angular."
target_audience:
  - "Java & Angular Teams"
  - "Operations Teams"
  - "Release Managers"
highlights:
  - "A broken release is replaced by the previous one without a person"
  - "Production waits for a yes from the people you name"
  - "Each image carries the list of all its parts"
tags:
  - brochure
  - software-engineering
  - delivery
  - containers
---

# Release Environments — Product Showcase

## Executive Pitch

Teams release rarely when a release is frightening. This box makes it small and reversible. Each merge reaches the test environment by itself. Production receives the same image after a person says yes. If it does not get healthy, the previous release runs again before anyone is called.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **What Runs in Production** | Ask the colleague who released it | The digest in the last run |
| **Broken Release** | A night on the telephone | The previous one returns by itself |
| **Who May Release** | Whoever knows the password | The people named in GitHub, with a record |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** what they may prepare, and what only people start.
- **Starter (`files/`):** Dockerfile, settings for one environment, a script for the release and two workflows.
- **Guide (`adoption/`):** how to prepare a host, name the approvers and try the way back.

## Adoption Impact

- **You bring a host:** any server with Docker that GitHub reaches over SSH. For Kubernetes you replace one script.
- **A short interruption:** the service restarts, which takes some seconds.
- **Plans of GitHub:** reviewers and signed images need GitHub Enterprise in private repositories. Without it, a person starts each release to production.
