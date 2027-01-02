#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUPPORTED_EXTENSIONS = new Set([".ts", ".java", ".cs", ".py", ".go", ".rs"]);
const IGNORED_DIRS = new Set(["node_modules", "dist", "target", "bin", "build", "vendor"]);

const DIRECT_OUTPORT_DELEGATION_REGEX =
  /\breturn\s+(?:await\s+)?(?:this\.|self\.)?[A-Za-z0-9_]*(?:OutPort|Port|Repository|Repo)\s*\.\s*(create|createAll|read|update|updateAll|delete|deleteAll|search|apply|send)\s*\(\s*[A-Za-z0-9_]+\s*\)\s*;?/g;

const MAPPED_ADAPTER_PLUMBING_REGEX =
  /\btoRight\s*\([\s\S]{1,220}?\.(?:save|insert|create|persist|update)\s*\([\s\S]{1,220}?\btoLeft\s*\(/g;

function computeLineNumber(sourceText, characterIndex) {
  let lineCount = 1;
  for (let cursor = 0; cursor < characterIndex; cursor++) {
    if (sourceText[cursor] === "\n") lineCount++;
  }
  return lineCount;
}

export function scanSourceForPassthroughCandidates(rawSource, relativeFilePath) {
  const candidates = [];

  let delegationMatch = DIRECT_OUTPORT_DELEGATION_REGEX.exec(rawSource);
  while (delegationMatch !== null) {
    const operationName = delegationMatch[1] ?? "operation";
    candidates.push({
      file: relativeFilePath,
      line: computeLineNumber(rawSource, delegationMatch.index),
      pattern: "pure-outport-delegation-service",
      operation: operationName,
      recommendedReplacement: `Replace pass-through "${operationName}" implementation with a declarative @${operationName[0].toUpperCase()}${operationName.slice(1)}Service / createDelegationServiceComponent binding.`,
    });
    delegationMatch = DIRECT_OUTPORT_DELEGATION_REGEX.exec(rawSource);
  }
  DIRECT_OUTPORT_DELEGATION_REGEX.lastIndex = 0;

  let mapperMatch = MAPPED_ADAPTER_PLUMBING_REGEX.exec(rawSource);
  while (mapperMatch !== null) {
    candidates.push({
      file: relativeFilePath,
      line: computeLineNumber(rawSource, mapperMatch.index),
      pattern: "map-persist-map-out-adapter",
      operation: "createOrUpdate",
      recommendedReplacement:
        "Replace hand-written toRight -> save -> toLeft adapter class with @JpaCreateAdapter / createMappedCreateAdapterComponent.",
    });
    mapperMatch = MAPPED_ADAPTER_PLUMBING_REGEX.exec(rawSource);
  }
  MAPPED_ADAPTER_PLUMBING_REGEX.lastIndex = 0;

  return candidates;
}

async function collectPolyglotFiles(rootDir) {
  let entries = [];
  try {
    entries = await fs.readdir(rootDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const collected = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectPolyglotFiles(fullPath)));
    } else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name))) {
      collected.push(fullPath);
    }
  }
  return collected.sort();
}

export async function runPassthroughScanCli(argv, workspaceDir = process.cwd()) {
  let targetSubdir = "src";
  for (let index = 2; index < argv.length; index++) {
    if (argv[index] === "--dir" && argv[index + 1]) {
      targetSubdir = argv[index + 1];
      index++;
    }
  }
  const scanRoot = path.resolve(workspaceDir, targetSubdir);
  const sourceFiles = await collectPolyglotFiles(scanRoot);
  const candidates = [];
  for (const filePath of sourceFiles) {
    const rawSource = await fs.readFile(filePath, "utf8");
    const relativeFilePath = path.relative(workspaceDir, filePath).replace(/\\/g, "/");
    candidates.push(...scanSourceForPassthroughCandidates(rawSource, relativeFilePath));
  }
  return {
    mode: "dry-run",
    scannedDirectory: targetSubdir,
    scannedFileCount: sourceFiles.length,
    candidateCount: candidates.length,
    delegationServiceCount: candidates.filter(
      (item) => item.pattern === "pure-outport-delegation-service",
    ).length,
    mappedAdapterCount: candidates.filter(
      (item) => item.pattern === "map-persist-map-out-adapter",
    ).length,
    candidates,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runPassthroughScanCli(process.argv).then((report) => {
    console.log(JSON.stringify(report, null, 2));
  });
}
