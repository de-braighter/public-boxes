---
description: "Introduces change specifications in a repository, from the first issue to a required check in CI."
---

# Introducing Change Specifications

1. Copy `files/SHOP-123-voucher-code.md` to `docs/specs/` as an example with an issue key of your own, or let the skill `change-specification-draft` write the first one.
2. Agree with the team who approves. The person who answers for the product is a good choice.
3. Name each criterion in the test that proves it, such as `@DisplayName("SHOP-123 AC-1: ...")` in JUnit or `it('SHOP-123 AC-1: ...')` in Vitest and Playwright.
4. Run the check in CI from the root of the repository:

```bash
node tools/checks/concept-change-specification/check-change-specifications.mjs
```

Write no specifications for changes of the past. Begin with the next issue that changes what a person can do.
