---
id: concept-angular-test-levels
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,e2e}/**/*.spec.ts"
summary: >-
  Page tests with Vitest, a few journeys in a real browser against the real
  backend, an accessibility scan, and a check that keeps the tests honest.
tags:
  - software-engineering
  - testing
  - angular
  - playwright
  - accessibility
category: automated-testing
adoption:
  tier: ai-guided
  guide: adoption/add-test-levels.md
  why_not_deterministic: "Which journeys of a person deserve a browser test is a decision about the product."
when_to_use:
  - "Angular applications with a backend that starts on the same computer"
  - "Teams that must meet WCAG 2.2 AA and want a tool to find the plain faults"
when_not_to_use:
  - "Libraries of components without pages (page tests are enough)"
  - "Backends that cannot start locally (answer the requests in page tests instead)"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-angular
  allowed_packages:
    - "@axe-core/playwright"
    - "@playwright/test"
  min_team_size: 1
  requires: []
  provides:
    - test-levels
  requires_capabilities: []
  conflicts_with: []
---

# Test Levels for Angular

This product box says which test goes where. Most tests render one page and answer its requests by hand. A few journeys run in a real browser against the running backend, by the names that a person reads. A scan with axe finds accessibility faults that a tool can see. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A browser journey proves page, proxy, contract, backend and database at once | It takes seconds, so only a few journeys belong there |
| Playwright starts both sides itself, so a person types one command | The computer needs Java and a container runtime for the backend |
| The scan finds missing labels and weak contrast without a person | A tool finds only a part of the rules of WCAG; people must test too |

## Structural Datasheet

```mermaid
flowchart LR
  Verify["npm run verify"] --> Page["Vitest: order-page.spec.ts"]
  Verify --> Rules["check-test-rules.mjs"]
  Journey["npm run e2e"] --> Browser["Playwright: place-order.spec.ts"]
  Browser --> Frontend["ng serve"]
  Frontend -- "/api" --> Backend["spring-boot:test-run"]
  Backend --> Database["PostgreSQL in a container"]
```

```text
playwright.config.ts                 # starts ../backend and this application
e2e/place-order.spec.ts              # one journey, one accessibility scan
src/app/order/order-page.spec.ts     # page test, from arch-angular-feature-application
tools/check-test-rules.mjs           # no skipped test, no .only, no fixed wait
```

## Mandatory Agent Rules

1. **Page Test First:** Loading, failure, refusal and validation of a page MUST be tested with Vitest and `HttpTestingController`, not in the browser.
2. **Few Journeys:** The folder `e2e/` MUST hold only journeys that the product cannot do without, such as placing an order. A journey MUST run against the real backend and MUST NOT answer requests itself.
3. **Find Like a Person:** Tests MUST find elements by label, role or text. They MUST NOT use CSS classes, element ids or XPath.
4. **Scan Each Page:** Each page MUST have one scan with the tags of WCAG 2.2 AA, with its error messages visible. Agents MUST NOT disable a rule of axe or exclude an element without a yes of a person.
5. **Do Not Claim Conformance:** A clean scan MUST NOT be called proof of WCAG conformance.
6. **Never Switch Off:** Agents MUST NOT use `skip`, `fixme`, `todo` or `only`, delete a failing test, or raise `retries` to make a run pass. `npm run check:tests` MUST run in CI.
7. **Wait for a Condition:** Tests MUST wait with `await expect(...)`. `waitForTimeout` and `setTimeout` MUST NOT stand in a test.
8. **Pin the Versions:** Projects SHOULD pin `@playwright/test` (verified with `1.66.1`) and `@axe-core/playwright` (verified with `4.14.1`) rather than floating version ranges.

## DO and DON'T Examples

### DO: Use the Page Like a Person

```ts
await page.getByLabel('Quantity').fill('2');
await page.getByLabel('Quantity').press('Enter');
await expect(page.getByRole('status')).toHaveText('Your order was placed.');
```

### DON'T: Depend on Markup and Time

```ts
test.skip('orders a product', async ({ page }) => {  // VIOLATION: check:tests fails
  await page.locator('.btn-primary').click();        // VIOLATION: a restyled button breaks the test
  await page.waitForTimeout(3000);                   // VIOLATION: check:tests fails
});
```
