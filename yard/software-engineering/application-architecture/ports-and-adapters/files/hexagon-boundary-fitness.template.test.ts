import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";

// Copy into tests/hexagon-boundary-fitness.test.ts to enforce 3-zone inward-only imports.
const REPOSITORY_ROOT = path.resolve(import.meta.dirname, "..");
const IMPORT_SPECIFIER_REGEX = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;

type HexagonZone =
  | "domain-model"
  | "domain-service"
  | "port-in"
  | "port-out"
  | "adapter-in"
  | "adapter-out"
  | "outside";

const FORBIDDEN_CORE_PACKAGES = new Set<string>([
  "pg",
  "mysql2",
  "typeorm",
  "prisma",
  "@prisma/client",
  "express",
  "fastify",
  "@grpc/grpc-js",
  "kafkajs",
  "amqplib",
]);

export function classifyHexagonZone(relativePath: string): HexagonZone {
  const normalized = relativePath.replace(/\\/g, "/");
  const zoneMatch =
    /(?:^|\/)(domain\/model|domain\/service|port\/in|port\/out|adapter\/in|adapter\/out)\//.exec(
      normalized,
    );
  if (!zoneMatch?.[1]) return "outside";
  return zoneMatch[1].replace("/", "-") as HexagonZone;
}

function isZoneImportForbidden(sourceZone: HexagonZone, targetZone: HexagonZone): boolean {
  if (sourceZone === "domain-model") {
    return targetZone !== "domain-model";
  }
  if (sourceZone === "port-in" || sourceZone === "port-out") {
    return targetZone !== "domain-model" && targetZone !== sourceZone;
  }
  if (sourceZone === "domain-service") {
    return targetZone === "adapter-in" || targetZone === "adapter-out";
  }
  if (sourceZone === "adapter-in") return targetZone === "adapter-out";
  if (sourceZone === "adapter-out") return targetZone === "adapter-in";
  return false;
}

export function inspectHexagonFileImports(options: {
  readonly repositoryRoot: string;
  readonly sourceFilePath: string;
  readonly rawSource: string;
}): readonly string[] {
  const relativeSource = path
    .relative(options.repositoryRoot, options.sourceFilePath)
    .replace(/\\/g, "/");
  const sourceZone = classifyHexagonZone(relativeSource);
  if (sourceZone === "outside") return [];

  const violations: string[] = [];
  const isCoreZone = !sourceZone.startsWith("adapter-");
  if (isCoreZone && /\bprocess\.env\b/.test(options.rawSource)) {
    violations.push(`${relativeSource}: core zone "${sourceZone}" accesses process.env`);
  }

  const sourceDir = path.dirname(options.sourceFilePath);
  let match = IMPORT_SPECIFIER_REGEX.exec(options.rawSource);
  while (match !== null) {
    const specifier = match[1]!;
    if (specifier.startsWith(".")) {
      const resolvedTarget = path
        .relative(options.repositoryRoot, path.resolve(sourceDir, specifier))
        .replace(/\\/g, "/");
      const targetZone = classifyHexagonZone(resolvedTarget);
      if (targetZone !== "outside" && isZoneImportForbidden(sourceZone, targetZone)) {
        violations.push(`${relativeSource} (${sourceZone}) -> ${resolvedTarget} (${targetZone})`);
      }
    } else if (isCoreZone && FORBIDDEN_CORE_PACKAGES.has(specifier)) {
      violations.push(`${relativeSource} (${sourceZone}) imports infrastructure SDK "${specifier}"`);
    }
    match = IMPORT_SPECIFIER_REGEX.exec(options.rawSource);
  }
  IMPORT_SPECIFIER_REGEX.lastIndex = 0;
  return violations;
}

async function collectTypeScriptFiles(directoryPath: string): Promise<string[]> {
  let entries = [];
  try {
    entries = await fs.readdir(directoryPath, { withFileTypes: true });
  } catch {
    return [];
  }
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

test("hexagon architectural fitness: domain, port, and adapter zones obey inward-only imports", async () => {
  const sourceFiles = await collectTypeScriptFiles(path.join(REPOSITORY_ROOT, "src"));
  const allViolations: string[] = [];
  for (const sourceFilePath of sourceFiles) {
    const rawSource = await fs.readFile(sourceFilePath, "utf8");
    allViolations.push(
      ...inspectHexagonFileImports({
        repositoryRoot: REPOSITORY_ROOT,
        sourceFilePath,
        rawSource,
      }),
    );
  }
  assert.deepEqual(allViolations, []);
});
