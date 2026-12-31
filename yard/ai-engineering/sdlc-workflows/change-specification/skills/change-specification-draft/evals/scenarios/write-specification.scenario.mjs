import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { runWriteSpecification } from "../../scripts/write-specification.mjs";

const DRAFT = {
  issue: "SHOP-7",
  title: "Order History",
  summary: "Customers see their former orders.",
  goal: "A customer finds a former order without calling the support.",
  outOfScope: "Cancelling an order.",
  criteria: [{ title: "Former orders are listed", given: "two orders", when: "the page opens", then: "both are shown" }],
  openQuestions: ["How many years back?"],
};

export async function runScenario({ tempDir }) {
  await fs.writeFile(path.join(tempDir, "draft.json"), JSON.stringify(DRAFT), "utf8");
  const command = ["node", "write-specification.mjs", "--input", "draft.json"];
  const preview = await runWriteSpecification([...command, "--dry-run"], tempDir);
  assert.equal(preview.mode, "dry-run");
  await assert.rejects(fs.access(path.join(tempDir, preview.filePath)));

  const created = await runWriteSpecification([...command, "--confirm"], tempDir);
  const markdown = await fs.readFile(path.join(tempDir, created.filePath), "utf8");
  assert.match(markdown, /- How many years back\?/);
  await assert.rejects(runWriteSpecification([...command, "--confirm"], tempDir), /already describes SHOP-7/);
}
