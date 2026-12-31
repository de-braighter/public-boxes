import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { runInitSkillCli } from "../../scripts/init-skill.mjs";

const execFileAsync = promisify(execFile);

export async function runScenario({ tempDir }) {
  const boxRelative = "yard/ai-engineering/agent-skills/sample-box";
  const boxAbsolute = path.join(tempDir, boxRelative);
  await fs.mkdir(boxAbsolute, { recursive: true });

  // 1. Safety-abort scenario: target directory lacking datasheet.md MUST refuse --confirm
  await assert.rejects(
    () =>
      runInitSkillCli(
        [
          "node",
          "init-skill.mjs",
          "--box-dir",
          boxRelative,
          "--skill",
          "sample-audit",
          "--description",
          "Audits workspace manifests for deterministic release readiness.",
          "--confirm",
        ],
        { cwd: tempDir },
      ),
    /does not contain datasheet\.md/,
  );

  await fs.writeFile(
    path.join(boxAbsolute, "datasheet.md"),
    "---\nid: concept-sample-box\n---\n",
    "utf8",
  );

  // 2. Happy-path scenario: --dry-run followed by --confirm scaffolds 6 files whose Tier-1 test passes
  const dryPreview = await runInitSkillCli(
    [
      "node",
      "init-skill.mjs",
      "--box-dir",
      boxRelative,
      "--skill",
      "sample-audit",
      "--description",
      "Audits workspace manifests for deterministic release readiness.",
      "--dry-run",
    ],
    { cwd: tempDir },
  );
  assert.equal(dryPreview.plannedFiles.length, 6);

  const created = await runInitSkillCli(
    [
      "node",
      "init-skill.mjs",
      "--box-dir",
      boxRelative,
      "--skill",
      "sample-audit",
      "--description",
      "Audits workspace manifests for deterministic release readiness.",
      "--confirm",
    ],
    { cwd: tempDir },
  );
  assert.equal(created.mode, "created");

  const generatedTier1Test = path.join(
    boxAbsolute,
    "skills",
    "sample-audit",
    "evals",
    "sample-audit.test.mjs",
  );
  const { stdout } = await execFileAsync("node", ["--test", generatedTier1Test], {
    cwd: tempDir,
  });
  assert.match(stdout, /sample-audit supports --dry-run/);
}
