#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

async function locateBrainDirectories(workspaceRoot) {
  const candidates = [];
  const singleRepoBrain = path.join(workspaceRoot, "docs", "brain");
  if (await fs.access(singleRepoBrain).then(() => true).catch(() => false)) {
    candidates.push(singleRepoBrain);
  }
  const specsDir = path.join(workspaceRoot, "specs");
  const specEntries = await fs.readdir(specsDir, { withFileTypes: true }).catch(() => []);
  for (const entry of specEntries) {
    if (entry.isDirectory() && entry.name.endsWith("-brain")) {
      candidates.push(path.join(specsDir, entry.name));
    }
  }
  return candidates;
}

export async function verifyDomainBrainStructure(workspaceRoot) {
  const brainDirs = await locateBrainDirectories(workspaceRoot);
  if (brainDirs.length === 0) {
    return { ok: true, checkedDirs: [], issues: [] };
  }
  const issues = [];
  for (const brainDir of brainDirs) {
    const label = path.relative(workspaceRoot, brainDir).replace(/\\/g, "/");
    for (const requiredRel of ["context/overview.md", "glossary.md"]) {
      const fullPath = path.join(brainDir, requiredRel);
      const rawText = await fs.readFile(fullPath, "utf8").catch(() => "");
      if (!rawText) {
        issues.push(`${label}/${requiredRel}: Missing required Domain Brain authority file.`);
        continue;
      }
      const normalized = rawText.replace(/\r\n/g, "\n");
      if (!normalized.startsWith("---\n") || normalized.indexOf("\n---\n", 4) === -1) {
        issues.push(`${label}/${requiredRel}: Missing YAML frontmatter block.`);
      }
    }
  }
  return {
    ok: issues.length === 0,
    checkedDirs: brainDirs.map((dir) => path.relative(workspaceRoot, dir).replace(/\\/g, "/")),
    issues,
  };
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}` || process.argv[1]?.endsWith("check-domain-brain.mjs")) {
  const rootDir = path.resolve(process.cwd(), process.argv[2] ?? ".");
  const report = await verifyDomainBrainStructure(rootDir);
  if (!report.ok) {
    for (const issue of report.issues) console.error(`[BRAIN-CHECK] ${issue}`);
    process.exitCode = 1;
  } else {
    console.log(`[OK] Verified ${report.checkedDirs.length} Domain Brain directory(ies).`);
  }
}
