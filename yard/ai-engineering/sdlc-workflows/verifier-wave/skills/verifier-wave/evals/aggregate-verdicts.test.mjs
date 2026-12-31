import assert from "node:assert/strict";
import test from "node:test";
import { aggregateGateVerdicts } from "../scripts/aggregate-verdicts.mjs";

test("aggregateGateVerdicts returns PASS with inconclusive annotation and BLOCK on blocking finding or missing gate", () => {
  const passReport = aggregateGateVerdicts(
    [
      { gate: "build-test", status: "INCONCLUSIVE", findings: [] },
      { gate: "reviewer", status: "PASS", findings: [{ severity: "NIT", file: "a.ts", line: 3, note: "Minor style." }] },
      { gate: "architecture", status: "PASS", findings: [] },
      { gate: "quality", status: "PASS", findings: [] },
    ],
    { repo: "orders", branch: "feat/x" },
  );
  assert.equal(passReport.verdict, "PASS");
  assert.deepEqual(passReport.inconclusiveGates, ["build-test"]);
  assert.match(passReport.markdown, /VERDICT: PASS \(build-test inconclusive\)/);

  const blockReport = aggregateGateVerdicts([
    { gate: "build-test", status: "PASS", findings: [] },
    { gate: "reviewer", status: "BLOCK", findings: [{ severity: "BLOCK", file: "b.ts", line: 10, note: "Null dereference." }] },
    { gate: "architecture", status: "PASS", findings: [] },
    { gate: "quality", status: "PASS", findings: [] },
  ]);
  assert.equal(blockReport.verdict, "BLOCK");
  assert.equal(blockReport.blockingCount, 1);
});
