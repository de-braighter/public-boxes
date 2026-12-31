import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { runSearchDomainBrainCli } from "../../scripts/search-domain-brain.mjs";

export async function runScenario({ tempDir }) {
  const brainDir = path.join(tempDir, "docs/brain");
  await fs.mkdir(path.join(brainDir, "context"), { recursive: true });
  await fs.writeFile(
    path.join(brainDir, "context/overview.md"),
    "---\ndescription: \"Core timekeeping landscape.\"\n---\n\n# Overview\n\n## Badge Ingestion\n\nSorting centers emit punch events over Kafka.\n",
    "utf8",
  );
  const found = await runSearchDomainBrainCli(
    ["node", "search-domain-brain.mjs", "--dir", "docs/brain", "--query", "Sorting centers"],
    tempDir,
  );
  assert.equal(found.brainGap, false);
  assert.equal(found.hits[0]?.citation, "context/overview.md#badge-ingestion");

  const gap = await runSearchDomainBrainCli(
    ["node", "search-domain-brain.mjs", "--dir", "docs/brain", "--query", "undocumented-policy"],
    tempDir,
  );
  assert.equal(gap.brainGap, true);
}
