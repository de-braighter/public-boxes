import assert from "node:assert/strict";
import test from "node:test";
import { evaluateMergePreflight } from "../scripts/squash-merge.mjs";

function buildValidPr(overrides = {}) {
  return {
    number: 6,
    state: "OPEN",
    isDraft: false,
    mergeStateStatus: "CLEAN",
    headRefName: "docs/yard-delivery-skills",
    baseRefName: "main",
    title: "docs(yard): bundle specyard-pr and specyard-merge skills",
    body: [
      "### Why",
      "",
      "Delivers four-tier verified PR and squash-merge skills in `concept-github-squash-delivery@1.1.0`.",
      "",
      "### Key Decisions",
      "",
      "- Preserves backticks via `--body-file` UTF-8 I/O.",
      "",
      "AI-Agent: Antigravity",
      "AI-Model: gemini-4-carbon-medium",
      "AI-Effort: medium",
      "AI-Tokens: 98000 (in=4000,cache=92000,out=2000)",
    ].join("\n"),
    statusCheckRollup: [
      { name: "yardmaster", status: "COMPLETED", conclusion: "SUCCESS" },
    ],
    ...overrides,
  };
}

test("evaluateMergePreflight approves CLEAN green PR with valid trailers", () => {
  const res = evaluateMergePreflight(buildValidPr());
  assert.equal(res.readyToMerge, true);
  assert.deepEqual(res.violations, []);
});

test("evaluateMergePreflight blocks BEHIND branch, failing yardmaster, checkboxes, and guessed tokens", () => {
  const behind = evaluateMergePreflight(
    buildValidPr({ mergeStateStatus: "BEHIND" }),
  );
  assert.equal(behind.readyToMerge, false);
  assert.ok(behind.violations.some((v) => v.includes("BEHIND")));

  const redCi = evaluateMergePreflight(
    buildValidPr({
      statusCheckRollup: [
        { name: "yardmaster", status: "COMPLETED", conclusion: "FAILURE" },
      ],
    }),
  );
  assert.equal(redCi.readyToMerge, false);
  assert.ok(redCi.violations.some((v) => v.includes("yardmaster")));

  const badBody = evaluateMergePreflight(
    buildValidPr({
      body: "### Why\nIncludes forbidden checkbox and guessed token count.\n- [x] Tested\n\nAI-Agent: Codex\nAI-Model: gpt-5\nAI-Effort: high\nAI-Tokens: ~40k",
    }),
  );
  assert.equal(badBody.readyToMerge, false);
  assert.ok(badBody.violations.some((v) => v.includes("checklist")));
  assert.ok(badBody.violations.some((v) => v.includes("AI-Tokens")));
});
