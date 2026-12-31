#!/usr/bin/env node
// Says how long the versions in use still receive repairs, as endoflife.date knows it.
// Usage: node tools/check-support.mjs   (fails when one has 90 days or less left)
import { existsSync, readFileSync } from "node:fs";

const SOURCE = process.env.SUPPORT_SOURCE ?? "https://endoflife.date/api/v1/products";
const WARNING_DAYS = 90;
const TIMEOUT_MILLISECONDS = 15_000;
const MILLISECONDS_PER_DAY = 86_400_000;

const VERSIONS_IN_USE = [
  { product: "spring-boot", file: "backend/pom.xml", pattern: /<artifactId>spring-boot-starter-parent<\/artifactId>\s*<version>(\d+\.\d+)/ },
  { product: "angular", file: "frontend/package.json", pattern: /"@angular\/core":\s*"[~^]?(\d+)/ },
  { product: "nodejs", file: ".node-version", pattern: /^v?(\d+)/ },
];

async function readDaysLeft(product, release) {
  const response = await fetch(`${SOURCE}/${product}/releases/${release}`, { signal: AbortSignal.timeout(TIMEOUT_MILLISECONDS) });
  if (!response.ok) throw new Error(`${product} ${release}: the source answered ${response.status}`);
  const { result } = await response.json();
  if (result?.isEol === true) return 0;
  // A new release may have no end yet.
  if (result?.isEol === false && result.eolFrom == null) return Number.POSITIVE_INFINITY;
  const end = Date.parse(result?.eolFrom);
  if (Number.isNaN(end)) throw new Error(`${product} ${release}: the source names no end that can be read`);
  return Math.floor((end - Date.now()) / MILLISECONDS_PER_DAY);
}

async function checkVersion({ product, file, pattern }) {
  const release = pattern.exec(readFileSync(file, "utf8"))?.[1];
  if (!release) throw new Error(`${file}: found no version of ${product}`);
  const daysLeft = await readDaysLeft(product, release);
  const isDue = daysLeft <= WARNING_DAYS;
  const time = daysLeft === Number.POSITIVE_INFINITY ? "no end is known" : `${Math.max(daysLeft, 0)} days left`;
  return { isDue, line: `${isDue ? "DUE " : "ok  "} ${product} ${release}: ${time}` };
}

const checks = VERSIONS_IN_USE.filter(({ file }) => existsSync(file)).map(checkVersion);
if (checks.length === 0) throw new Error("Found no file that names a version.");
for (const { status, value, reason } of await Promise.allSettled(checks)) {
  console.log(status === "fulfilled" ? value.line : `FAIL ${reason.message}`);
  if (status === "rejected" || value.isDue) process.exitCode = 1;
}
