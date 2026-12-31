---
id: brochure-supply-chain-checks
type: brochure
status: active
item_id: concept-supply-chain-checks
tagline: "Know which weakness you ship, before someone else does."
headline: "Most of your application was written by strangers. This box keeps an eye on it."
summary: "Human product brochure for concept-supply-chain-checks: updates, known weaknesses and code scanning for Maven and npm on GitHub."
target_audience:
  - "Java & Angular Teams"
  - "Security Officers"
  - "Teams With Customers Who Ask for Proof"
highlights:
  - "Compares all libraries every morning, not only when someone changes code"
  - "Bundles small updates into one pull request a week"
  - "Lets nobody accept a weakness without a reason and an end"
tags:
  - brochure
  - software-engineering
  - security
  - supply-chain
---

# Supply Chain Checks — Product Showcase

## Executive Pitch

A small web application brings along hundreds of libraries. When one of them turns out to be weak, the question is always the same: are we affected? This box answers it every morning. Updates come in small portions, so that the urgent one is not the first in two years.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **New Weakness** | You read about it in the news | A red run names the library the next morning |
| **Updates** | Once a year, all at once | A few each week |
| **Accepted Risk** | Forgotten in a list | Comes back on the agreed day |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** when a library may be added, and who accepts a weakness.
- **Starter (`files/`):** the settings for Dependabot, a workflow and a script that also runs on your computer.
- **Guide (`adoption/`):** how a project with fifty findings gets started.

## Adoption Impact

- **Free parts:** Dependabot and OSV-Scanner cost nothing, also for private repositories.
- **Paid part:** scanning your own code with CodeQL needs GitHub Code Security in private repositories. It stays off until you switch it on.
- **Names of libraries leave the house:** osv.dev receives names and versions, not your code.
