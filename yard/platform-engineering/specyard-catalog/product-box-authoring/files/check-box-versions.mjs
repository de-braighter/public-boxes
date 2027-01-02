#!/usr/bin/env node
// Refuses a Product Box whose rules, starters, checks or skills changed while its version stayed the same.
// A receipt names a version, so the same version must always mean the same content.
// Usage: node check-box-versions.mjs <base revision>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** What a project receives with a box. A brochure and an adoption guide help a person and bind no code. */
const RECEIVED_PARTS = ["datasheet.md", "files/", "checks/", "skills/"];
const BOX_DEPTH = 4;
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

const [base] = process.argv.slice(2);
if (!base) throw new Error("Name the base revision, such as origin/main.");

const runGit = (args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: MAX_OUTPUT_BYTES, stdio: ["ignore", "pipe", "pipe"] });
const mergeBase = runGit(["merge-base", base, "HEAD"]).trim();

/** Answers undefined for a datasheet that does not state a version. */
const versionOf = (datasheet) => /^version:\s*"?([^"\s]+)"?\s*$/m.exec(datasheet)?.[1];

function readFormerDatasheet(box) {
  const tracked = runGit(["ls-tree", "--name-only", mergeBase, "--", `${box}/datasheet.md`]).trim();
  return tracked ? runGit(["show", `${mergeBase}:${box}/datasheet.md`]) : undefined;
}

function findBoxOf(file) {
  const segments = file.split("/");
  const part = segments.slice(BOX_DEPTH).join("/");
  const isReceived = RECEIVED_PARTS.some((received) => (received.endsWith("/") ? part.startsWith(received) : part === received));
  return isReceived ? segments.slice(0, BOX_DEPTH).join("/") : undefined;
}

// Without renames, a moved file counts at its old and at its new place.
const changedFiles = runGit(["diff", "--name-only", "--no-renames", "-z", mergeBase, "--", "yard"]).split("\0").filter(Boolean);
const changedBoxes = [...new Set(changedFiles.map(findBoxOf).filter(Boolean))].sort();
const findings = changedBoxes.flatMap((box) => {
  const former = readFormerDatasheet(box);
  const datasheet = path.join(box, "datasheet.md");
  // A new box has no former version, and a removed one has no new content.
  if (!former || !fs.existsSync(datasheet)) return [];
  const version = versionOf(fs.readFileSync(datasheet, "utf8"));
  return version === versionOf(former) ? [`${box} changed, but its version is still ${version}`] : [];
});

for (const finding of findings) console.error(`[BOX VERSION] ${finding}`);
console.log(`${changedBoxes.length} box(es) changed, ${findings.length} without a new version.`);
process.exitCode = findings.length > 0 ? 1 : 0;
