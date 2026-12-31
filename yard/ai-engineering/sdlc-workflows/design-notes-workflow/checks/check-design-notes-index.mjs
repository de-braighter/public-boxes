#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

export async function verifyDesignNotesDirectory(designNotesDir) {
  const exists = await fs
    .access(designNotesDir)
    .then(() => true)
    .catch(() => false);
  if (!exists) {
    return { ok: true, checkedCount: 0, issues: [] };
  }

  const entries = (await fs.readdir(designNotesDir))
    .filter((name) => name.endsWith(".md"))
    .sort();
  const issues = [];
  const indexFile = entries.find((name) => /^DN-0000-.*\.md$/.test(name));
  if (entries.length > 0 && !indexFile) {
    issues.push("Missing DN-0000-index.md in docs/design-notes/.");
  }

  const indexContent = indexFile
    ? await fs.readFile(path.join(designNotesDir, indexFile), "utf8")
    : "";
  const seenNumbers = new Set();

  for (const fileName of entries) {
    const rawText = await fs.readFile(path.join(designNotesDir, fileName), "utf8");
    const normalized = rawText.replace(/\r\n/g, "\n");
    if (!normalized.startsWith("---\n") || normalized.indexOf("\n---\n", 4) === -1) {
      issues.push(`${fileName}: Missing YAML frontmatter block.`);
    }
    const numberMatch = /^(DN-\d{4})-/.exec(fileName);
    if (!numberMatch) {
      issues.push(`${fileName}: Filename must start with DN-NNNN-<slug>.md.`);
      continue;
    }
    const dnId = numberMatch[1];
    if (seenNumbers.has(dnId)) {
      issues.push(`${fileName}: Duplicate Design Note number ${dnId}.`);
    }
    seenNumbers.add(dnId);
    if (dnId !== "DN-0000" && indexFile && !indexContent.includes(fileName)) {
      issues.push(`${fileName}: Not linked in ${indexFile}.`);
    }
  }

  return { ok: issues.length === 0, checkedCount: entries.length, issues };
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}` || process.argv[1]?.endsWith("check-design-notes-index.mjs")) {
  const targetDir = path.resolve(process.cwd(), process.argv[2] ?? "docs/design-notes");
  const result = await verifyDesignNotesDirectory(targetDir);
  if (!result.ok) {
    for (const issue of result.issues) console.error(`[DN-CHECK] ${issue}`);
    process.exitCode = 1;
  } else {
    console.log(`[OK] Verified ${result.checkedCount} Design Note file(s).`);
  }
}
