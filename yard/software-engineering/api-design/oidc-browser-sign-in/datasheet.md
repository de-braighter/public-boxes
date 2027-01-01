---
id: concept-oidc-browser-sign-in
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{backend,frontend}/**"
summary: >-
  Sign-in with OpenID Connect for a Spring Boot backend and its Angular page:
  the backend holds the tokens, the browser holds only a session cookie.
tags:
  - software-engineering
  - api-design
  - authentication
  - openid-connect
  - spring-security
  - angular
category: authentication
adoption:
  tier: ai-guided
  guide: adoption/add-sign-in.md
  why_not_deterministic: "The identity provider, the public endpoints and the owner of each record differ per application."
when_to_use:
  - "A page and its backend under one address, with people who sign in at Entra ID, Keycloak, Okta or another OpenID Connect provider"
  - "Angular applications that keep access tokens in the browser today"
when_not_to_use:
  - "Interfaces that only other programs call (verify a bearer token there, as concept-zero-trust-api-auth says)"
  - "A page and a backend under two unrelated addresses, where the session cookie does not reach the backend"
cost:
  complexity: 3
  setup_effort: 2
  operational_overhead: 2
  token_footprint: 2
constraints:
  allowed_stacks:
    - java-spring
    - typescript-angular
  allowed_packages:
    - org.springframework.boot:spring-boot-starter-security-oauth2-client
    - org.springframework.boot:spring-boot-starter-security-oauth2-client-test
  min_team_size: 1
  requires: []
  provides:
    - browser-sign-in
  requires_capabilities: []
  conflicts_with: []
---

# Sign-In for Spring Boot and Angular

This product box signs people in without a token in the browser. Spring Security talks to the identity provider and keeps the tokens in its session. The page asks `/api/me` who is there. A test calls every endpoint without a sign-in and fails when one answers that nobody listed. The rules on ownership come from [Zero-Trust API Authentication](../zero-trust-api-auth/datasheet.md). It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A script injected into the page finds no token to steal | The backend holds sessions, so several instances need a shared session store |
| No sign-in library in Angular, and no refresh of tokens in the page | Page and backend must share one address, in development by the proxy |
| A new endpoint is closed until someone opens it | A session that ends in the middle of a form loses what was typed |

## Structural Datasheet

```mermaid
sequenceDiagram
  participant Page as Angular page
  participant Backend as Spring Boot
  participant Provider as Identity provider
  Page->>Backend: GET /api/me
  Backend-->>Page: 401
  Page->>Backend: opens /oauth2/authorization/shop
  Backend->>Provider: redirect with PKCE and state
  Provider->>Backend: /login/oauth2/code/shop
  Backend-->>Page: redirect to / with the session cookie
  Page->>Backend: POST /api/orders with the header X-XSRF-TOKEN
```

```text
backend/src/main/java/example/shop/
  ShopApplication.java                              # declares "identity" as a shared module
  identity/internal/SecurityConfiguration.java      # what is open; all else is closed
  identity/internal/SignedInPersonController.java   # GET /api/me
backend/src/test/java/example/shop/
  identity/EveryEndpointIsGuardedTest.java          # calls each endpoint without a sign-in
  TestIdentityProvider.java                         # Keycloak in a container, for your computer and the browser tests
  TestSignIn.java                                   # for module tests, needs no provider
frontend/src/app/identity/                          # guard, interceptor, name and sign-out
```

## Mandatory Agent Rules

1. **No Token in the Browser:** Access, refresh and ID tokens MUST stay in the backend. No endpoint may return one, and the page MUST NOT store one.
2. **Closed by Default:** `SecurityConfiguration` MUST end with `anyRequest().authenticated()`. An open endpoint MUST be named with its method, there and in `PUBLIC_ENDPOINTS` of `EveryEndpointIsGuardedTest`. Agents MUST ask a person before they add one.
3. **Keep the Protection Against Forged Requests:** Agents MUST NOT disable CSRF protection. The page MUST send changes through Angular's `HttpClient` to addresses that start with `/`.
4. **Ownership From the Session:** The key of a person MUST come from the authentication, never from a path, a query or a body. A query for a record with an owner MUST name that owner.
5. **401 for Scripts:** Paths below `/api/` MUST answer 401 and MUST NOT redirect to the provider.
6. **The Backend Decides:** A guard in Angular MUST only spare people a wasted click. It MUST NOT be the only protection.
7. **Secrets From the Environment:** Issuer, client key and client secret MUST come from the environment. `shop-realm.json` holds invented values for a container on your computer, and MUST NOT be used elsewhere.
8. **Sign Out on Both Sides:** Sign-out MUST end the session of the backend and the one of the provider.
9. **Shared Sessions Before a Second Instance:** Before the backend runs more than once, sessions MUST move to a shared store, such as Spring Session with JDBC.

## DO and DON'T Examples

### DO: Take the Owner From the Session

```java
var customerKey = SecurityContextHolder.getContext().getAuthentication().getName(); // "sub" of the provider
return orderRepository.findByIdAndCustomerKey(orderId, customerKey)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
```

### DON'T: Trust the Request or Keep a Token in the Page

```java
@GetMapping("/api/customers/{customerKey}/orders")
List<Order> listOrders(@PathVariable String customerKey) { /* VIOLATION: anyone reads the orders of anyone */ }
```

```ts
localStorage.setItem('access_token', token); // VIOLATION: every script of the page can read it
```
