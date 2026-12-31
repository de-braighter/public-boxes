import assert from "node:assert/strict";
import test from "node:test";
import {
  buildGovernedPrBody,
  classifyDiffPhase,
  sumTranscriptTokens,
  validateTitleForPhase,
} from "../scripts/prepare-pr.mjs";

test("classifyDiffPhase defaults to single-PR unified delivery and supports optional strictPhases", () => {
  assert.equal(
    classifyDiffPhase([
      "docs/design-notes/DN-0002.md",
      "yard/software-engineering/delivery-governance/github-squash-delivery/datasheet.md",
      "src/cli/index.ts",
    ]).phase,
    "unified",
  );
  assert.equal(
    classifyDiffPhase(["briefs/05-release.md", "AGENTS.md"], {
      strictPhases: true,
    }).phase,
    "brief",
  );
  assert.equal(
    classifyDiffPhase(
      [
        "yard/software-engineering/delivery-governance/github-squash-delivery/datasheet.md",
        ".agents/skills/specyard-pr/SKILL.md",
        ".claude/skills/specyard-pr/SKILL.md",
      ],
      { strictPhases: true },
    ).phase,
    "blueprint",
  );
  assert.throws(
    () =>
      classifyDiffPhase(["briefs/05-release.md", "src/cli/index.ts"], {
        strictPhases: true,
      }),
    /yardmaster-phase-isolation/,
  );
});

test("sumTranscriptTokens computes exact totals excluding CHECKPOINT steps and falls back to unavailable", () => {
  const sampleJsonl = [
    JSON.stringify({
      step_index: 10,
      type: "PLANNER_RESPONSE",
      model: "gemini-4-carbon-medium",
      input_tokens: 100,
      cache_read_tokens: 400,
      output_tokens: 50,
    }),
    JSON.stringify({
      step_index: 11,
      type: "CHECKPOINT",
      input_tokens: 9999,
      cache_read_tokens: 9999,
      output_tokens: 9999,
    }),
    JSON.stringify({
      step_index: 12,
      type: "PLANNER_RESPONSE",
      model: "gemini-4-carbon-medium",
      input_tokens: 200,
      cache_read_tokens: 600,
      output_tokens: 50,
    }),
  ].join("\n");

  const res = sumTranscriptTokens(sampleJsonl, 10);
  assert.equal(res.formatted, "1400 (in=300,cache=1000,out=100)");
  assert.equal(res.detectedModel, "gemini-4-carbon-medium");
  assert.equal(sumTranscriptTokens("", 0).formatted, "unavailable");
});

test("buildGovernedPrBody preserves backticks, rejects checkboxes and guessed tokens, and supports human mode", () => {
  const body = buildGovernedPrBody({
    phase: "blueprint",
    why: "Adds `specyard-pr` and `specyard-merge` to `concept-github-squash-delivery@1.1.0`.",
    changes: "- Preserves inline `backticks` via UTF-8 file I/O.",
    agent: "Antigravity",
    model: "gemini-4-carbon-medium",
    effort: "medium",
    tokens: "1400 (in=300,cache=1000,out=100)",
  });
  assert.match(body, /`specyard-pr`/);
  assert.match(body, /AI-Tokens: 1400 \(in=300,cache=1000,out=100\)/);

  const humanBody = buildGovernedPrBody({
    phase: "brief",
    why: "Clarifies acceptance criteria for phase-tailored CI checks in Brief 03.",
    changes: "- Refined AC-2 wording in briefs/03-ci-and-pr-governance-brief.md.",
    human: true,
  });
  assert.match(humanBody, /AI-Agent: none\n$/);

  assert.throws(
    () =>
      buildGovernedPrBody({
        phase: "implementation",
        why: "Validates checkbox rejection in governed PR bodies.",
        changes: "- [x] Ran all unit tests",
        human: true,
      }),
    /pr-no-checkbox-noise/,
  );

  assert.throws(
    () =>
      buildGovernedPrBody({
        phase: "implementation",
        why: "Validates zero-guessing token rule in governed PR bodies.",
        changes: "- Updated CI validator.",
        agent: "Antigravity",
        model: "Gemini",
        effort: "medium",
        tokens: "~12k",
      }),
    /pr-ai-tokens-exact/,
  );

  validateTitleForPhase("blueprint", "docs(yard): bundle delivery skills");
  assert.throws(
    () => validateTitleForPhase("brief", "feat: invalid brief title"),
    /pr-conventional-title/,
  );
});
