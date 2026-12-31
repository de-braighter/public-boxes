---
id: concept-contract-code-generation
type: concept
status: active
version: "1.0.0"
scope: "{api,backend,frontend}/**"
summary: >-
  One OpenAPI file generates the Spring interfaces and the Angular types with
  runtime checks, so a changed contract breaks the build and not the customer.
tags:
  - software-engineering
  - api-design
  - openapi
  - code-generation
  - spring-boot
  - angular
category: api-code-generation
adoption:
  tier: ai-guided
  guide: adoption/generate-from-contract.md
  why_not_deterministic: "Controllers and services that exist must be fitted to the generated interfaces one by one."
when_to_use:
  - "A Spring Boot backend and an Angular frontend in one repository"
  - "Teams where a renamed field was found only in the browser"
when_not_to_use:
  - "Frontend and backend in separate repositories (the contract must then be published as a package)"
  - "Interfaces that partners call: generation does not show a break to callers outside the repository"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
    - typescript-angular
  allowed_packages:
    - org.openapitools:openapi-generator-maven-plugin
    - "@hey-api/openapi-ts"
    - zod
  min_team_size: 1
  requires:
    - concept-openapi-contract-first
  provides:
    - generated-api-client
  requires_capabilities: []
  conflicts_with: []
---

# Contract to Code for Spring and Angular

This product box makes `api/openapi.yaml` the only place where the HTTP interface is written. Maven generates the interfaces that the controllers implement. npm generates the types and the checks that the page uses. It extends [OpenAPI 3.1 Contract-First Design](../openapi-contract-first/datasheet.md) and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A changed field fails both builds at the places that use it | Two generators to keep up to date |
| Path, method, status of success and constraints are written once | Statuses of errors are described, but no build proves them |
| The page checks each answer at run time with Zod, without code by hand | Adds Zod to the page |
| Generated code is not committed, so it never lags behind | A fresh checkout must generate before the editor knows the types |

## Structural Datasheet

```mermaid
flowchart LR
  Contract["api/openapi.yaml"] -- "openapi-generator-maven-plugin" --> Java["example.shop.contract: CatalogApi, OrderApi, models"]
  Contract -- "@hey-api/openapi-ts" --> TypeScript["src/app/contract: types and Zod schemas"]
  Java --> Controllers["Controllers implement the interfaces"]
  TypeScript --> Features["httpResource and gateways"]
```

```text
api/openapi.yaml
backend/pom.xml                               # plugin of files/backend/openapi-plugin.xml
backend/target/generated-sources/openapi/     # not committed
frontend/openapi-ts.config.ts
frontend/src/app/contract/                    # not committed
```

## Mandatory Agent Rules

1. **Contract First:** Agents MUST change `api/openapi.yaml` before controllers or pages, and MUST ship contract, backend and frontend in one pull request.
2. **No Hand-Written Twin:** Paths, request and response types of the interface MUST NOT be written by hand on either side.
3. **Implement the Interface:** Each controller MUST implement the generated interface of its tag. It MUST NOT carry `@RequestMapping` or constraints of its own.
4. **Keep the Contract at the Door:** Generated types MUST stay in controllers on one side and in features that call the server on the other. A controller MUST map them to the types of its module.
5. **Check Answers With the Schema:** The frontend MUST parse each answer that it shows with the generated Zod schema, such as `zListProductsResponse`.
6. **Never Commit Generated Code:** The generated folders MUST be ignored by Git, and each build MUST generate them first.
7. **One Tag per Module:** Each operation MUST have one tag, named after the business area, and an `operationId`. Both become names in the code.
8. **Pin the Generators:** Both generators MUST be pinned to one exact version. The starter was run with openapi-generator 7.29.0, `@hey-api/openapi-ts` 0.99.0 and Zod 4.6.7.

## DO and DON'T Examples

### DO: Implement and Parse What the Contract Says

```java
@RestController
class OrderController implements OrderApi {
    @Override
    public PlacedOrder placeOrder(PlaceOrderRequest request) { /* maps and calls OrderService */ }
}
```

```ts
const PRODUCTS_URL: ListProductsData['url'] = '/api/products'; // a wrong path does not compile

readonly products = httpResource(() => PRODUCTS_URL, {
  parse: (answer) => zListProductsResponse.parse(answer),
});
```

### DON'T: Write the Interface a Second Time

```ts
interface Product { sku: string; name: string } // VIOLATION: a twin of the contract, and already wrong
```
