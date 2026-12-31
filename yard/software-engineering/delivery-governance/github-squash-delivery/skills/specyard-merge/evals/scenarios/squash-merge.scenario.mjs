import { execFile } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { runSquashMergeCli } from "../../scripts/squash-merge.mjs";

const execFileAsync = promisify(execFile);

export async function runScenario({ tempDir }) {
  const remoteDir = path.join(tempDir, "remote.git");
  const workDir = path.join(tempDir, "work");
  await execFileAsync("git", ["init", "--bare", "-b", "main", remoteDir]);
  await execFileAsync("git", ["clone", remoteDir, workDir]);
  await execFileAsync("git", ["config", "user.email", "eval@specyard.dev"], {
    cwd: workDir,
  });
  await execFileAsync("git", ["config", "user.name", "SpecYard Eval"], {
    cwd: workDir,
  });

  await fs.writeFile(path.join(workDir, "README.md"), "# Main\n", "utf8");
  await execFileAsync("git", ["add", "."], { cwd: workDir });
  await execFileAsync("git", ["commit", "-m", "chore: initial"], {
    cwd: workDir,
  });
  await execFileAsync("git", ["push", "-u", "origin", "main"], {
    cwd: workDir,
  });

  await execFileAsync("git", ["checkout", "-b", "docs/brief-99"], {
    cwd: workDir,
  });
  await fs.writeFile(path.join(workDir, "brief.md"), "# Brief 99\n", "utf8");
  await execFileAsync("git", ["add", "."], { cwd: workDir });
  await execFileAsync("git", ["commit", "-m", "docs(brief): add brief 99"], {
    cwd: workDir,
  });

  let currentState = {
    number: 99,
    state: "OPEN",
    isDraft: false,
    mergeStateStatus: "CLEAN",
    headRefName: "docs/brief-99",
    baseRefName: "main",
    title: "docs(brief): add Brief 99 with `backticks`",
    body: "### Why\nVerifies backtick-safe squash merges via `squash-merge.mjs`.\n\n### Key Requirements\n- Keep `backticks` intact.\n\nAI-Agent: Antigravity\nAI-Model: gemini-4-carbon-medium\nAI-Effort: medium\nAI-Tokens: 1500",
    statusCheckRollup: [
      { name: "yardmaster", status: "COMPLETED", conclusion: "FAILURE" },
    ],
  };

  let capturedBody = "";
  const execGh = async (ghArgs, execOpts) => {
    if (ghArgs[0] === "pr" && ghArgs[1] === "view") {
      return { stdout: JSON.stringify(currentState), stderr: "" };
    }
    if (ghArgs[0] === "pr" && ghArgs[1] === "merge") {
      const bodyIdx = ghArgs.indexOf("--body-file");
      capturedBody = await fs.readFile(ghArgs[bodyIdx + 1], "utf8");
      await execFileAsync("git", ["checkout", "main"], { cwd: execOpts.cwd });
      await execFileAsync("git", ["merge", "--squash", "docs/brief-99"], {
        cwd: execOpts.cwd,
      });
      await execFileAsync(
        "git",
        ["commit", "-m", currentState.title, "-m", capturedBody],
        { cwd: execOpts.cwd },
      );
      await execFileAsync("git", ["push", "origin", "main"], {
        cwd: execOpts.cwd,
      });
      return { stdout: "Merged", stderr: "" };
    }
    throw new Error(`Unexpected gh args: ${ghArgs.join(" ")}`);
  };

  // 1. Safety-abort scenario: failing yardmaster check MUST refuse --confirm
  await assert.rejects(
    () =>
      runSquashMergeCli(["node", "squash-merge.mjs", "--pr", "99", "--confirm"], {
        cwd: workDir,
        execGh,
      }),
    /Preflight failed/,
  );

  // 2. Happy-path scenario: green yardmaster check squash-merges cleanly & syncs local main
  currentState = {
    ...currentState,
    statusCheckRollup: [
      { name: "yardmaster", status: "COMPLETED", conclusion: "SUCCESS" },
    ],
  };
  const merged = await runSquashMergeCli(
    ["node", "squash-merge.mjs", "--pr", "99", "--confirm"],
    { cwd: workDir, execGh },
  );
  assert.equal(merged.merged, true);
  assert.equal(merged.mainSha.length, 40);
  assert.match(capturedBody, /`squash-merge\.mjs`/);
}
