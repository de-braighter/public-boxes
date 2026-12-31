---
description: "Adds sign-in with OpenID Connect to a Spring Boot backend and an Angular page, new or existing."
---

# Adding the Sign-In

The files fit the starters of `arch-modular-spring-service`, `arch-angular-feature-application` and the two boxes on test levels.

## Table of Contents

- [1. Backend](#1-backend)
- [2. Frontend](#2-frontend)
- [3. Provider](#3-provider)
- [4. An Application That Exists](#4-an-application-that-exists)

## 1. Backend

1. Copy `files/backend/src/` over the backend. It replaces `ShopApplication`, `TestApplication` and two module tests.
2. Add `files/backend/sign-in-dependencies.xml` to the dependencies, and `files/backend/sign-in.yaml` to `application.yaml`.
3. List the endpoints that anyone may call, in `SecurityConfiguration` and in `EveryEndpointIsGuardedTest`.
4. Run `./mvnw --batch-mode verify`.

With `concept-contract-code-generation`, describe `GET /api/me` in `api/openapi.yaml` under a tag `identity`, and let `SignedInPersonController` implement the generated interface.

## 2. Frontend

Copy `files/frontend/` over the frontend. Then run `npm run verify` and `npm run e2e`. The browser signs in as `ada` at a Keycloak that starts with the backend.

## 3. Provider

Ask the team that runs the provider for a confidential client with these values:

| Setting | Value |
| :--- | :--- |
| Flow | Authorization code with PKCE (`S256`) |
| Redirect address | `https://<your address>/login/oauth2/code/shop` |
| Address after sign-out | `https://<your address>` |
| Scopes | `openid`, `profile` |

Give the backend `SIGN_IN_ISSUER`, `SIGN_IN_CLIENT_ID` and `SIGN_IN_CLIENT_SECRET` from its environment. The proxy before the backend must send `X-Forwarded-Proto` and `X-Forwarded-Host`, and must replace those that come from outside.

## 4. An Application That Exists

1. Add the backend part first. Endpoints that other programs call with a bearer token keep their own filter chain with a lower `@Order`.
2. Run `EveryEndpointIsGuardedTest`, and go through the open endpoints with a person who knows what they serve.
3. Look for queries by a key alone, and add the owner to each.
4. Move the page to the cookie last, and remove its sign-in library, its token storage and its refresh.
