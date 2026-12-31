import assert from "node:assert/strict";
import test from "node:test";
import { searchMarkdownSections } from "../scripts/search-domain-brain.mjs";

test("searchMarkdownSections locates matching lines and formats section citations", () => {
  const sample = [
    "# System Overview",
    "",
    "## Upstream Feeds",
    "",
    "ELZE publishes raw badge punches to topic timekeeping.raw-punches.v2.",
  ].join("\n");
  const hits = searchMarkdownSections("domains/ingestion/dependencies.md", sample, "badge punches");
  assert.equal(hits.length, 1);
  assert.equal(hits[0]?.citation, "domains/ingestion/dependencies.md#upstream-feeds");
  assert.equal(hits[0]?.line, 5);
});
