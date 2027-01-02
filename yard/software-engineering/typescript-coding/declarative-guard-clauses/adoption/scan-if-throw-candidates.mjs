#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const IF_THROW_PATTERN =
  /\bif\s*\(\s*([^()\r\n]+(?:\([^()\r\n]*\)[^()\r\n]*)*)\s*\)\s*\{?\s*throw\s+new\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(([\s\S]*?)\)\s*;\s*\}?/g;

const NEGATED_IDENTIFIER_PATTERN = /^!\s*([A-Za-z_$][A-Za-z0-9_$.]*)$/;
const NULLISH_EQUALITY_PATTERN =
  /^([A-Za-z_$][A-Za-z0-9_$.]*)\s*(?:===|==)\s*(?:undefined|null)$/;

function computeLineNumber(sourceText, characterIndex) {
  let lineCount = 1;
  for (let cursor = 0; cursor < characterIndex; cursor++) {
    if (sourceText[cursor] === "\n") lineCount++;
  }
  return lineCount;
}

export function classifyGuardCandidate(conditionText, errorClassName, errorArgsText) {
  const trimmedCondition = conditionText.trim();
  const compactArgs = errorArgsText.replace(/\s+/g, " ").trim();
  const negatedMatch = NEGATED_IDENTIFIER_PATTERN.exec(trimmedCondition);
  if (negatedMatch) {
    return {
      recommendedGuard: "throwUnless",
      narrowsType: true,
      replacementPreview: `throwUnless(${negatedMatch[1]}, () => new ${errorClassName}(${compactArgs}));`,
    };
  }
  const nullishMatch = NULLISH_EQUALITY_PATTERN.exec(trimmedCondition);
  if (nullishMatch) {
    return {
      recommendedGuard: "throwUnless",
      narrowsType: true,
      replacementPreview: `throwUnless(${nullishMatch[1]} !== undefined && ${nullishMatch[1]} !== null, () => new ${errorClassName}(${compactArgs}));`,
    };
  }
  return {
    recommendedGuard: "throwWhen",
    narrowsType: false,
    replacementPreview: `throwWhen(${trimmedCondition}, () => new ${errorClassName}(${compactArgs}));`,
  };
}

export function scanSourceForGuardCandidates(rawSource, relativeFilePath) {
  const candidates = [];
  let match = IF_THROW_PATTERN.exec(rawSource);
  while (match !== null) {
    const conditionText = match[1] ?? "";
    const errorClassName = match[2] ?? "Error";
    const errorArgsText = match[3] ?? "";
    const classification = classifyGuardCandidate(
      conditionText,
      errorClassName,
      errorArgsText,
    );
    candidates.push({
      file: relativeFilePath,
      line: computeLineNumber(rawSource, match.index),
      condition: conditionText.trim(),
      errorClass: errorClassName,
      ...classification,
    });
    match = IF_THROW_PATTERN.exec(rawSource);
  }
  IF_THROW_PATTERN.lastIndex = 0;
  return candidates;
}

async function collectTypeScriptFiles(rootDir) {
  let entries = [];
  try {
    entries = await fs.readdir(rootDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
      continue;
    }
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectTypeScriptFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

export async function runGuardCandidateScanCli(argv, workspaceDir = process.cwd()) {
  let targetSubdir = "src";
  for (let index = 2; index < argv.length; index++) {
    if (argv[index] === "--dir" && argv[index + 1]) {
      targetSubdir = argv[index + 1];
      index++;
    }
  }
  const scanRoot = path.resolve(workspaceDir, targetSubdir);
  const tsFiles = await collectTypeScriptFiles(scanRoot);
  const allCandidates = [];
  for (const filePath of tsFiles) {
    const rawSource = await fs.readFile(filePath, "utf8");
    const relativeFilePath = path.relative(workspaceDir, filePath).replace(/\\/g, "/");
    allCandidates.push(...scanSourceForGuardCandidates(rawSource, relativeFilePath));
  }
  return {
    mode: "dry-run",
    scannedDirectory: targetSubdir,
    scannedFileCount: tsFiles.length,
    candidateCount: allCandidates.length,
    throwUnlessCount: allCandidates.filter((item) => item.recommendedGuard === "throwUnless").length,
    throwWhenCount: allCandidates.filter((item) => item.recommendedGuard === "throwWhen").length,
    candidates: allCandidates,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runGuardCandidateScanCli(process.argv).then((report) => {
    console.log(JSON.stringify(report, null, 2));
  });
}
