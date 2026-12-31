#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function toAnchorSlug(headingText) {
  return headingText
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function searchMarkdownSections(relativeFilePath, rawMarkdown, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const lines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  let currentHeading = "top";
  const matches = [];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const headingMatch = /^#{1,3}\s+(.+)$/.exec(line);
    if (headingMatch) {
      currentHeading = headingMatch[1].trim();
    }
    if (line.toLowerCase().includes(needle)) {
      matches.push({
        file: relativeFilePath,
        line: index + 1,
        heading: currentHeading,
        citation: `${relativeFilePath}#${toAnchorSlug(currentHeading)}`,
        excerpt: line.trim(),
      });
    }
  }
  return matches;
}

async function collectMarkdownPaths(rootDir, prefix = "") {
  const entries = await fs.readdir(rootDir, { withFileTypes: true }).catch(() => []);
  const results = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const subPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectMarkdownPaths(fullPath, subPath)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push({ relativePath: subPath, fullPath });
    }
  }
  return results.sort((left, right) =>
    left.relativePath.localeCompare(right.relativePath),
  );
}

function parseCliArgs(argv) {
  const args = {};
  for (let idx = 2; idx < argv.length; idx++) {
    const token = argv[idx];
    if (token.startsWith("--") && argv[idx + 1] !== undefined) {
      args[token.slice(2)] = argv[++idx];
    }
  }
  return args;
}

export async function runSearchDomainBrainCli(argv, cwd = process.cwd()) {
  const args = parseCliArgs(argv);
  const query = (args.query ?? "").trim();
  if (!query) {
    throw new Error("Provide --query <keyword>.");
  }
  const brainDir = path.resolve(cwd, args.dir ?? "docs/brain");
  const files = await collectMarkdownPaths(brainDir);
  const hits = [];
  for (const entry of files) {
    const raw = await fs.readFile(entry.fullPath, "utf8");
    hits.push(...searchMarkdownSections(entry.relativePath, raw, query));
  }
  return {
    brainDir: path.relative(cwd, brainDir).replace(/\\/g, "/") || ".",
    query,
    filesScanned: files.length,
    brainGap: hits.length === 0,
    hits,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSearchDomainBrainCli(process.argv)
    .then((report) => console.log(JSON.stringify(report, null, 2)))
    .catch((error) => {
      console.error(`[domain-explainer ERROR] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    });
}
