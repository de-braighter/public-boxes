import assert from "node:assert/strict";
import test from "node:test";
import { renderSpecification, slugOf } from "../scripts/write-specification.mjs";

const DRAFT = {
  issue: "SHOP-123",
  title: "Voucher Code in the Cart",
  summary: "Customers enter a voucher code.",
  goal: "A customer sees the lowered total before paying.",
  outOfScope: "Creating vouchers.",
  criteria: [{ title: "A valid voucher lowers the total", given: "a cart", when: "a code is entered", then: "the total falls" }],
};

test("a draft names its issue, numbers its criteria and is never approved", () => {
  const { fileName, markdown } = renderSpecification({ ...DRAFT, status: "approved" });
  assert.equal(fileName, "SHOP-123-voucher-code-in-the-cart.md");
  assert.match(markdown, /^status: draft$/m);
  assert.match(markdown, /^### AC-1: A valid voucher lowers the total$/m);
  assert.match(markdown, /## Open Questions\n\nNone\.\n$/);
});

test("a draft without a criterion, with a broken key or with line breaks is refused", () => {
  assert.throws(() => renderSpecification({ ...DRAFT, criteria: [] }), /At least one acceptance criterion/);
  assert.throws(() => renderSpecification({ ...DRAFT, issue: "../x" }), /not an issue key/);
  assert.throws(() => renderSpecification({ ...DRAFT, goal: "a\n## Status" }), /one line of text/);
});

test("a title becomes a file name without accents or signs", () => {
  assert.equal(slugOf("Köln & Zürich: Lieferung!"), "koln-zurich-lieferung");
});
