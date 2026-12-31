import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  parseInitSkillArgs,
  runInitSkillCli,
} from "../scripts/init-skill.mjs";

test("parseInitSkillArgs enforces kebab-case names, third-person descriptions, and explicit mode flags", () => {
  assert.throws(
    () =>
      parseInitSkillArgs([
        "node",
        "init-skill.mjs",
        "--box-dir",
        "yard/a-b/c-d/item",
        "--skill",
        "Invalid_Camel",
        "--description",
        "Validates manifests across repositories when requested.",
        "--dry-run",
      ]),
    /kebab-case/,
  );

  assert.throws(
    () =>
      parseInitSkillArgs([
        "node",
        "init-skill.mjs",
        "--box-dir",
        "yard/a-b/c-d/item",
        "--skill",
        "valid-skill",
        "--description",
        "You can use this skill whenever manifests change.",
        "--dry-run",
      ]),
    /third person/,
  );

  assert.throws(
    () =>
      parseInitSkillArgs([
        "node",
        "init-skill.mjs",
        "--box-dir",
        "yard/a-b/c-d/item",
        "--skill",
        "valid-skill",
        "--description",
        "Validates manifests across repositories when requested.",
      ]),
    /--dry-run or --confirm/,
  );
});

test("runInitSkillCli blocks path traversal, keeps --dry-run read-only, and scaffolds 6 files on --confirm", async () => {
  const workspaceDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "specyard-skill-init-unit-"),
  );
  try {
    const boxRelative = "yard/ai-engineering/agent-skills/demo-box";
    const boxAbsolute = path.join(workspaceDir, boxRelative);
    await fs.mkdir(boxAbsolute, { recursive: true });
    await fs.writeFile(
      path.join(boxAbsolute, "datasheet.md"),
      "---\nid: concept-demo\n---\n",
      "utf8",
    );

    await assert.rejects(
      () =>
        runInitSkillCli(
          [
            "node",
            "init-skill.mjs",
            "--box-dir",
            "../outside-workspace",
            "--skill",
            "demo-check",
            "--description",
            "Audits release notes across repositories when requested.",
            "--dry-run",
          ],
          { cwd: workspaceDir },
        ),
      /escapes workspace boundary/,
    );

    const preview = await runInitSkillCli(
      [
        "node",
        "init-skill.mjs",
        "--box-dir",
        boxRelative,
        "--skill",
        "demo-check",
        "--description",
        "Audits release notes across repositories when requested.",
        "--dry-run",
      ],
      { cwd: workspaceDir },
    );
    assert.equal(preview.mode, "dry-run");
    assert.equal(preview.plannedFiles.length, 6);
    await assert.rejects(
      fs.access(path.join(boxAbsolute, "skills", "demo-check")),
    );

    const created = await runInitSkillCli(
      [
        "node",
        "init-skill.mjs",
        "--box-dir",
        boxRelative,
        "--skill",
        "demo-check",
        "--description",
        "Audits release notes across repositories when requested.",
        "--confirm",
      ],
      { cwd: workspaceDir },
    );
    assert.equal(created.mode, "created");
    assert.equal(created.createdFiles.length, 6);

    await assert.rejects(
      () =>
        runInitSkillCli(
          [
            "node",
            "init-skill.mjs",
            "--box-dir",
            boxRelative,
            "--skill",
            "demo-check",
            "--description",
            "Audits release notes across repositories when requested.",
            "--confirm",
          ],
          { cwd: workspaceDir },
        ),
      /already exists/,
    );
  } finally {
    await fs.rm(workspaceDir, { recursive: true, force: true });
  }
});
