import { execFile } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { runPreparePrCli } from "../../scripts/prepare-pr.mjs";

const execFileAsync = promisify(execFile);

export async function runScenario({ tempDir }) {
  await execFileAsync("git", ["init", "-b", "main"], { cwd: tempDir });
  await execFileAsync("git", ["config", "user.email", "eval@specyard.dev"], {
    cwd: tempDir,
  });
  await execFileAsync("git", ["config", "user.name", "SpecYard Eval"], {
    cwd: tempDir,
  });
  await execFileAsync("git", ["config", "commit.gpgsign", "false"], {
    cwd: tempDir,
  });

  await fs.mkdir(path.join(tempDir, "briefs"), { recursive: true });
  await fs.writeFile(path.join(tempDir, "briefs/01-init.md"), "# Init\n", "utf8");
  await execFileAsync("git", ["add", "."], { cwd: tempDir });
  await execFileAsync("git", ["commit", "-m", "docs(brief): init"], {
    cwd: tempDir,
  });

  // 1. Happy path: pure Phase-1 brief diff with backticks & transcript JSONL
  await execFileAsync("git", ["checkout", "-b", "docs/brief-02"], {
    cwd: tempDir,
  });
  await fs.writeFile(path.join(tempDir, "briefs/02-next.md"), "# Next\n", "utf8");
  await fs.writeFile(path.join(tempDir, "AGENTS.md"), "# Compiled\n", "utf8");
  await execFileAsync("git", ["add", "."], { cwd: tempDir });
  await execFileAsync("git", ["commit", "-m", "docs(brief): add brief 02"], {
    cwd: tempDir,
  });

  const transcriptPath = path.join(tempDir, "transcript.jsonl");
  await fs.writeFile(
    transcriptPath,
    `${JSON.stringify({
      step_index: 5,
      type: "PLANNER_RESPONSE",
      model: "gemini-4-carbon-medium",
      input_tokens: 500,
      cache_read_tokens: 2000,
      output_tokens: 150,
    })}\n`,
    "utf8",
  );

  const preview = await runPreparePrCli(
    [
      "node",
      "prepare-pr.mjs",
      "--dry-run",
      "--base",
      "main",
      "--title",
      "docs(brief): add Brief 02 specification",
      "--why",
      "Defines deterministic `Brief 02` requirements with intact `backticks`.",
      "--changes",
      "- Added `briefs/02-next.md` and recompiled `AGENTS.md`.",
      "--agent",
      "Antigravity",
      "--effort",
      "medium",
      "--transcript",
      transcriptPath,
    ],
    tempDir,
  );
  assert.equal(preview.mode, "dry-run");
  assert.equal(preview.phase, "unified");
  assert.equal(preview.tokens, "2650 (in=500,cache=2000,out=150)");
  assert.match(preview.body, /`Brief 02`/);

  // 2. Unified 1-PR default allows docs + src together; --strict-phases aborts mixed diff
  await fs.mkdir(path.join(tempDir, "src"), { recursive: true });
  await fs.writeFile(path.join(tempDir, "src/leak.ts"), "export const x = 1;\n");
  await execFileAsync("git", ["add", "."], { cwd: tempDir });
  await execFileAsync("git", ["commit", "-m", "cohesive change"], { cwd: tempDir });

  const unifiedPreview = await runPreparePrCli(
    [
      "node",
      "prepare-pr.mjs",
      "--dry-run",
      "--base",
      "main",
      "--title",
      "feat(initializr): ship design note and implementation together",
      "--why",
      "Delivers cohesive Design Note and implementation in a single PR.",
      "--changes",
      "- Added design note and src/leak.ts.",
      "--human",
    ],
    tempDir,
  );
  assert.equal(unifiedPreview.phase, "unified");

  await assert.rejects(
    () =>
      runPreparePrCli(
        [
          "node",
          "prepare-pr.mjs",
          "--dry-run",
          "--strict-phases",
          "--base",
          "main",
          "--title",
          "docs(brief): illegal mixed PR",
          "--why",
          "Attempts to smuggle TypeScript code inside a strict-phase brief PR.",
          "--changes",
          "- Mixed src/leak.ts with briefs/02-next.md.",
          "--human",
        ],
        tempDir,
      ),
    /yardmaster-phase-isolation/,
  );
}
