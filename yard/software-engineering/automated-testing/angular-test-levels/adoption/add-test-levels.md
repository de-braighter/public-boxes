---
description: "Adds browser journeys, an accessibility scan and the check of the tests to an Angular application, new or existing."
---

# Adding the Test Levels to an Angular Application

The steps assume the folders `backend/` and `frontend/` side by side in one repository.

## A Project From the Starters

1. The backend starts with `./mvnw spring-boot:test-run`, as `concept-spring-test-levels` sets it up.
2. Copy `files/` over `frontend/` and register the commands:

```bash
cd frontend
npm install --save-dev @playwright/test@1.66.1 @axe-core/playwright@4.14.1
npx playwright install chromium
npm pkg set 'scripts.e2e=playwright test' 'scripts.check:tests=node tools/check-test-rules.mjs'
printf '%s\n' /playwright-report/ /test-results/ >> .gitignore
```

3. Put `npm run check:tests &&` before `ng test` in the script `verify`.
4. Run `npm run verify`, then `npm run e2e`.

## A Project That Exists

1. Without a backend that starts locally, change `webServer` in `playwright.config.ts`. Any command that ends in a running backend with known data will do.
2. Begin with the one journey that costs most when it breaks.
3. Add the scan page by page. When a page has many faults, repair them in small pull requests, and add its scan with the last one.
4. Keep old Cypress or Protractor tests until a journey here covers the same. Then delete them in the same pull request.
