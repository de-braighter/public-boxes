---
id: brochure-oidc-browser-sign-in
type: brochure
status: active
item_id: concept-oidc-browser-sign-in
tagline: "Sign in with the account your people already have, and keep tokens out of the browser."
headline: "Every door is closed until somebody opens it on purpose."
summary: "Human product brochure for concept-oidc-browser-sign-in: OpenID Connect sign-in for Spring Boot and Angular, with a test that tries every endpoint."
target_audience:
  - "Spring Boot & Angular Teams"
  - "Security Officers"
  - "Tech Leads"
highlights:
  - "Works with any provider that speaks OpenID Connect, such as Entra ID, Keycloak or Okta"
  - "No token and no sign-in library in the browser"
  - "A test that calls every endpoint without a sign-in, also those of tomorrow"
tags:
  - brochure
  - software-engineering
  - authentication
  - java
  - angular
---

# Sign-In for Spring Boot and Angular — Product Showcase

## Executive Pitch

Most guides teach a page to fetch a token and keep it in the browser. One bad script is then enough to take it. This box leaves the tokens in the backend. The browser gets a cookie that no script can read. And one test tries every endpoint without a sign-in, so a forgotten check shows up in the build and not in the news.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Tokens** | In the storage of the browser | In the backend only |
| **New Endpoint** | Open until someone thinks of it | Closed until someone opens it |
| **Work on Your Computer** | A shared test account at the provider | A provider of its own, started with the backend |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** what stays closed, whose data a person may see, and what an agent must ask first.
- **Starter (`files/`):** sign-in, sign-out and the name of the person, for backend and frontend, with tests in a real browser.
- **Guide (`adoption/`):** the setup at the provider, and the way out for pages that hold tokens today.

## Adoption Impact

- **One address:** page and backend must be reachable under the same address. A proxy does it.
- **Sessions:** a second instance of the backend needs a shared session store first.
