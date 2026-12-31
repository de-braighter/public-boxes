#!/usr/bin/env node
// Tells which parts of the repository a change affects, one line "<part>=<true|false>" per part.
// Without a base revision, every part counts as affected.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [baseRevision] = process.argv.slice(2);
const { parts, documents } = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "parts.json"), "utf8"));

const liesIn = (file, places) => places.some((place) => (place.endsWith("/") ? file.startsWith(place) : file === place));

function listChangedFiles(base) {
  // Without renames, a moved file counts at its old and at its new place.
  const output = execFileSync("git", ["diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"], { encoding: "utf8" });
  return output.split("\0").filter(Boolean);
}

function findAffectedParts(files) {
  const isUnknown = (file) => !liesIn(file, documents) && !Object.values(parts).some((places) => liesIn(file, places));
  // A file that no part names, such as this workflow, could change any part.
  const affectsAll = files.some(isUnknown);
  return Object.entries(parts).map(([part, places]) => [part, affectsAll || files.some((file) => liesIn(file, places))]);
}

const affectedParts = baseRevision
  ? findAffectedParts(listChangedFiles(baseRevision))
  : Object.keys(parts).map((part) => [part, true]);
console.log(affectedParts.map(([part, isAffected]) => `${part}=${isAffected}`).join("\n"));
