---
description: "Lets a Spring Boot backend and an Angular frontend in one repository generate their HTTP types from one OpenAPI contract."
---

# Generating Both Sides From One Contract

The steps assume the folders `api/`, `backend/` and `frontend/` in one repository. The files fit the starters of `arch-modular-spring-service` and `arch-angular-feature-application`.

## 1. Contract

Copy `files/api/openapi.yaml`, or write your own. For a service that exists, describe the paths as they answer today, not as you wish them. Improve them later in small changes.

## 2. Backend

Add `files/backend/openapi-plugin.xml` to the plugins of `backend/pom.xml` and set the two packages. Let each controller implement the generated interface of its tag, as the two controllers in `files/backend/` do. Remove `@RequestMapping`, constraints and request records that the contract now gives. Then run `./mvnw --batch-mode verify`.

## 3. Frontend

```bash
cd frontend
npm install zod@4.6.7
npm pkg set --json 'overrides={"@hey-api/openapi-ts":{"cross-spawn":"7.1.2","js-yaml":"5.6.2","semver":"7.8.6"}}'
npm install --save-dev @hey-api/openapi-ts@0.99.0
npm pkg set 'scripts.generate=openapi-ts' 'scripts.prestart=npm run generate'
npm pkg set 'scripts.verify=npm run generate && npm run check:boundaries && ng test --watch=false && ng build'
echo '/src/app/contract/' >> .gitignore
```

Copy `files/frontend/` over the project, remove `src/app/catalog/product.ts`, and run `npm run verify`.

The `overrides` replace three packages of the generator that `npm audit` reported on 2026-12-30. Remove them once a newer generator passes the audit without them.

## 4. Proof

Rename a field of a response in `api/openapi.yaml` for a moment. Both builds must fail where the old name is used.
