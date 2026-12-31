#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUPPORTED_EXTENSIONS = new Set([".ts", ".java", ".cs", ".py", ".go", ".rs"]);
const IGNORED_DIRS = new Set(["node_modules", "dist", "target", "bin", "build", "vendor"]);

const INFRA_LEAK_REGEX =
  /\b(?:jakarta\.persistence|javax\.persistence|org\.springframework\.web|io\.grpc|Microsoft\.EntityFrameworkCore|Microsoft\.AspNetCore|sqlalchemy|fastapi|database\/sql|net\/http|actix_web|sqlx|typeorm|@prisma\/client|fastify|express|process\.env)\b/;

/** An import line of any supported language that names an adapter package or folder. */
const ADAPTER_IMPORT_REGEX =
  /^[ \t]*(?:import|export|using|use|from)\b[^\n;]*\badapters?\b/m;

const CROSS_ADAPTER_IN_TO_OUT_REGEX = /adapter[./\\]out\b/;
const CROSS_ADAPTER_OUT_TO_IN_REGEX = /adapter[./\\]in\b/;

const PUBLIC_METHOD_LINE_REGEX =
  /^\s*(?:export\s+)?(?:public\s+)?(?:async\s+)?(?:fn\s+|func\s+|def\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/gm;

const IGNORED_METHOD_NAMES = new Set([
  "if",
  "for",
  "while",
  "switch",
  "catch",
  "constructor",
  "return",
]);

function computeLineNumber(sourceText, characterIndex) {
  let lineNumber = 1;
  for (let cursor = 0; cursor < characterIndex; cursor++) {
    if (sourceText[cursor] === "\n") lineNumber++;
  }
  return lineNumber;
}

export function classifyFileZone(relativeFilePath) {
  const normalized = relativeFilePath.replace(/\\/g, "/");
  if (/(?:^|\/)domain\/model\//.test(normalized)) return "domain-model";
  if (/(?:^|\/)domain\/service\//.test(normalized)) return "domain-service";
  if (/(?:^|\/)domain\//.test(normalized)) return "domain";
  if (/(?:^|\/)port\/in\//.test(normalized)) return "port-in";
  if (/(?:^|\/)port\/out\//.test(normalized)) return "port-out";
  if (/(?:^|\/)adapter\/in\//.test(normalized)) return "adapter-in";
  if (/(?:^|\/)adapter\/out\//.test(normalized)) return "adapter-out";
  return "unpartitioned";
}

function countDeclaredOperations(rawSource) {
  const names = [];
  let match = PUBLIC_METHOD_LINE_REGEX.exec(rawSource);
  while (match !== null) {
    const candidateName = match[1] ?? "";
    if (!IGNORED_METHOD_NAMES.has(candidateName) && !candidateName.startsWith("_")) {
      names.push(candidateName);
    }
    match = PUBLIC_METHOD_LINE_REGEX.exec(rawSource);
  }
  PUBLIC_METHOD_LINE_REGEX.lastIndex = 0;
  return names;
}

export function scanSourceForHexagonFindings(rawSource, relativeFilePath) {
  const zone = classifyFileZone(relativeFilePath);
  const findings = [];
  const isCoreZone =
    zone === "domain-model" ||
    zone === "domain-service" ||
    zone === "domain" ||
    zone === "port-in" ||
    zone === "port-out";

  const infraMatch = INFRA_LEAK_REGEX.exec(rawSource);
  if ((isCoreZone || zone === "unpartitioned") && infraMatch) {
    findings.push({
      file: relativeFilePath,
      line: computeLineNumber(rawSource, infraMatch.index),
      zone,
      kind: isCoreZone ? "core-infrastructure-leak" : "outbound-port-extraction-candidate",
      token: infraMatch[0],
    });
  }

  const adapterImport = isCoreZone ? ADAPTER_IMPORT_REGEX.exec(rawSource) : null;
  if (adapterImport) {
    findings.push({
      file: relativeFilePath,
      line: computeLineNumber(rawSource, adapterImport.index),
      zone,
      kind: "core-adapter-dependency",
      token: adapterImport[0].trim(),
    });
  }

  if (zone === "adapter-in" && CROSS_ADAPTER_IN_TO_OUT_REGEX.test(rawSource)) {
    findings.push({
      file: relativeFilePath,
      line: 1,
      zone,
      kind: "cross-adapter-shortcut",
      token: "adapter/in -> adapter/out",
    });
  }
  if (zone === "adapter-out" && CROSS_ADAPTER_OUT_TO_IN_REGEX.test(rawSource)) {
    findings.push({
      file: relativeFilePath,
      line: 1,
      zone,
      kind: "cross-adapter-shortcut",
      token: "adapter/out -> adapter/in",
    });
  }

  const isPortOrService =
    zone === "port-in" || zone === "port-out" || zone === "domain-service";
  const operations = countDeclaredOperations(rawSource);
  if (isPortOrService && operations.length > 3) {
    findings.push({
      file: relativeFilePath,
      line: 1,
      zone,
      kind: "isp-multi-operation-split-candidate",
      token: `${operations.length} operations (${operations.slice(0, 4).join(", ")})`,
    });
  }
  return findings;
}

async function collectPolyglotFiles(rootDir) {
  let entries = [];
  try {
    entries = await fs.readdir(rootDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectPolyglotFiles(fullPath)));
    } else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

/** The source folder of the root and of each folder below it, such as backend/src. */
async function listDefaultSourceFolders(workspaceDir) {
  const entries = await fs.readdir(workspaceDir, { withFileTypes: true }).catch(() => []);
  const nested = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .filter((entry) => entry.name !== "src" && !IGNORED_DIRS.has(entry.name))
    .map((entry) => `${entry.name}/src`)
    .sort();
  const candidates = await Promise.all(
    ["src", ...nested].map(async (folder) => {
      const stats = await fs.stat(path.join(workspaceDir, folder)).catch(() => null);
      return stats?.isDirectory() ? folder : null;
    }),
  );
  return candidates.filter((folder) => folder !== null);
}

export async function runHexagonBoundaryScanCli(argv, workspaceDir = process.cwd()) {
  let targetSubdir = "";
  for (let index = 2; index < argv.length; index++) {
    if (argv[index] === "--dir" && argv[index + 1]) {
      targetSubdir = argv[index + 1];
      index++;
    }
  }
  const scannedFolders = targetSubdir
    ? [targetSubdir]
    : await listDefaultSourceFolders(workspaceDir);
  const sourceFiles = [];
  for (const folder of scannedFolders) {
    sourceFiles.push(...(await collectPolyglotFiles(path.resolve(workspaceDir, folder))));
  }
  const findings = [];
  for (const filePath of sourceFiles) {
    const rawSource = await fs.readFile(filePath, "utf8");
    const relativeFilePath = path.relative(workspaceDir, filePath).replace(/\\/g, "/");
    findings.push(...scanSourceForHexagonFindings(rawSource, relativeFilePath));
  }
  return {
    mode: "dry-run",
    scannedDirectory: scannedFolders.join(", ") || "src",
    scannedFileCount: sourceFiles.length,
    findingCount: findings.length,
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runHexagonBoundaryScanCli(process.argv).then((report) => {
    console.log(JSON.stringify(report, null, 2));
  });
}
