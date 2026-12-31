#!/usr/bin/env node
// Fails when a feature of src/app imports the inside of another feature, or when features depend on each other in a circle.
import fs from "node:fs";
import path from "node:path";

const IMPORT_REGEX = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g;
const PATH_ALIAS_REGEX = /^\s*"paths"\s*:/m;

const projectDir = path.resolve(process.argv[2] ?? ".");
const appDir = path.join(projectDir, "src", "app");

function listSourceFiles(directory) {
  return fs
    .readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((relativePath) => relativePath.endsWith(".ts"))
    .map((relativePath) => path.join(directory, relativePath));
}

function listFeatures() {
  return fs
    .readdirSync(appDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

/** Splits a path below src/app into the feature and the rest. A file directly in src/app belongs to no feature. */
function locate(absolutePath, features) {
  const [first = "", ...rest] = path.relative(appDir, absolutePath).split(path.sep);
  return features.includes(first) ? { feature: first, inside: rest.join("/") } : { feature: undefined, inside: first };
}

function listRelativeImports(sourceFile) {
  const source = fs.readFileSync(sourceFile, "utf8");
  return [...source.matchAll(IMPORT_REGEX)].map((match) => match[2]).filter((specifier) => specifier.startsWith("."));
}

function isPublicPart(inside) {
  return inside === "" || /^index(?:\.[jt]s)?$/.test(inside);
}

function inspectImport({ sourceFile, specifier, features, usedByFeature }) {
  const importer = locate(sourceFile, features);
  const target = locate(path.resolve(path.dirname(sourceFile), specifier), features);
  if (importer.feature === target.feature) return [];
  const place = `${path.relative(projectDir, sourceFile)} imports "${specifier}"`;
  if (target.feature === undefined) return [`${place}: a feature must not depend on the frame of the application.`];
  if (importer.feature !== undefined) usedByFeature.get(importer.feature).add(target.feature);
  return isPublicPart(target.inside) ? [] : [`${place}: import from the index.ts of "${target.feature}" instead.`];
}

function findCycle(usedByFeature) {
  const finished = new Set();
  const visit = (feature, trail) => {
    if (trail.includes(feature)) return [...trail.slice(trail.indexOf(feature)), feature];
    if (finished.has(feature)) return undefined;
    for (const used of usedByFeature.get(feature)) {
      const cycle = visit(used, [...trail, feature]);
      if (cycle) return cycle;
    }
    finished.add(feature);
    return undefined;
  };
  for (const feature of usedByFeature.keys()) {
    const cycle = visit(feature, []);
    if (cycle) return cycle;
  }
  return undefined;
}

function inspectProject() {
  const features = listFeatures();
  if (features.length === 0) return ["src/app holds no feature folder, so nothing was checked."];
  const usedByFeature = new Map(features.map((feature) => [feature, new Set()]));
  const problems = listSourceFiles(appDir).flatMap((sourceFile) =>
    listRelativeImports(sourceFile).flatMap((specifier) =>
      inspectImport({ sourceFile, specifier, features, usedByFeature }),
    ),
  );
  const cycle = findCycle(usedByFeature);
  if (cycle) problems.push(`Features depend on each other in a circle: ${cycle.join(" -> ")}.`);
  if (PATH_ALIAS_REGEX.test(fs.readFileSync(path.join(projectDir, "tsconfig.json"), "utf8"))) {
    problems.push('tsconfig.json declares "paths": this check cannot follow an alias. Use relative imports.');
  }
  return problems;
}

const problems = inspectProject();
for (const problem of problems) console.error(problem);
if (problems.length === 0) console.log("Feature boundaries hold.");
process.exitCode = problems.length === 0 ? 0 : 1;
