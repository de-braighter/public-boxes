import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const REPOSITORY_ROOT = path.resolve(import.meta.dirname, "..");
const MAX_SOURCE_LINES = 250;
const RELATIVE_IMPORT_REGEX =
  /\b(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g;

async function collectTypeScriptFiles(directoryPath: string): Promise<string[]> {
  const entries = await fs.readdir(directoryPath, { withFileTypes: true });
  const collected: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectTypeScriptFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      collected.push(fullPath);
    }
  }
  return collected.sort();
}

function findAdapterImportViolations(options: {
  readonly repositoryRoot: string;
  readonly sourceFilePath: string;
  readonly rawSource: string;
}): string[] {
  const { repositoryRoot, sourceFilePath, rawSource } = options;
  const violations: string[] = [];
  const sourceDirectory = path.dirname(sourceFilePath);
  let match = RELATIVE_IMPORT_REGEX.exec(rawSource);

  while (match !== null) {
    const resolvedTarget = path
      .relative(repositoryRoot, path.resolve(sourceDirectory, match[1]!))
      .replace(/\\/g, "/");
    if (/^src\/(?:cli|mcp|http)\//.test(resolvedTarget)) {
      const relativeSource = path
        .relative(repositoryRoot, sourceFilePath)
        .replace(/\\/g, "/");
      violations.push(`${relativeSource} -> ${resolvedTarget}`);
    }
    match = RELATIVE_IMPORT_REGEX.exec(rawSource);
  }
  RELATIVE_IMPORT_REGEX.lastIndex = 0;
  return violations;
}

test("architectural fitness: every src/**/*.ts module stays within 250 lines", async () => {
  const sourceFiles = await collectTypeScriptFiles(
    path.join(REPOSITORY_ROOT, "src"),
  );
  for (const sourceFile of sourceFiles) {
    const rawContent = await fs.readFile(sourceFile, "utf8");
    const lines = rawContent.replace(/\r\n/g, "\n").split("\n");
    const lineCount =
      lines[lines.length - 1] === "" ? lines.length - 1 : lines.length;
    assert.ok(
      lineCount <= MAX_SOURCE_LINES,
      `${path.relative(REPOSITORY_ROOT, sourceFile)} has ${lineCount} lines (max ${MAX_SOURCE_LINES})`,
    );
  }
});

test("architectural fitness: src/core/** never imports outer transport adapters", async () => {
  const coreFiles = await collectTypeScriptFiles(
    path.join(REPOSITORY_ROOT, "src", "core"),
  );
  const violations: string[] = [];
  for (const coreFile of coreFiles) {
    const rawSource = await fs.readFile(coreFile, "utf8");
    violations.push(
      ...findAdapterImportViolations({
        repositoryRoot: REPOSITORY_ROOT,
        sourceFilePath: coreFile,
        rawSource,
      }),
    );
  }
  assert.deepEqual(violations, []);
});
