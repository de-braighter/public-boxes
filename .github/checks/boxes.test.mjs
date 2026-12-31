// Checks that this repository is complete by itself. It needs Node.js only and installs nothing.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RELATIVE_LINK_PATTERN = /\]\((?![a-z][a-z0-9+.-]*:|#)([^)#\s]+)/gi;
/** Links of a starter file lead to places in the repository that receives it. */
const STARTER_FILES_SEGMENT = "/files/";
const execFileAsync = promisify(execFile);
// A skill may start tests of its own, and those print nothing when they take themselves for a part of this run.
delete process.env.NODE_TEST_CONTEXT;

async function listFiles(directory) {
  const entries = await fs.readdir(path.join(ROOT, directory), { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(ROOT, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .sort();
}

const readText = (filePath) => fs.readFile(path.join(ROOT, filePath), "utf8");
const exists = (filePath) => fs.access(path.join(ROOT, filePath)).then(() => true, () => false);

const yardFiles = await listFiles("yard");
const markdownFiles = ["README.md", ...yardFiles, ...(await listFiles("yardmaster"))].filter((file) => file.endsWith(".md"));

/** Reads the lists of box ids in the generated catalog.yaml, without a YAML library. */
function listCatalogIds(catalog) {
  const [boxes, bundles = ""] = catalog.split(/^bundles:.*$/m);
  const listIds = (text) => [...text.matchAll(/^\s+- ((?:arch|concept)-[a-z0-9-]+)$/gm)].map((match) => match[1]);
  return { publicIds: listIds(boxes), bundledIds: listIds(bundles) };
}

test("the catalog lists exactly the boxes that lie here, and each package uses these only", async () => {
  const { publicIds, bundledIds } = listCatalogIds(await readText("yard/catalog.yaml"));
  const datasheets = yardFiles.filter((file) => /^yard\/[^/]+\/[^/]+\/[^/]+\/datasheet\.md$/.test(file));
  const boxIds = [];
  for (const datasheet of datasheets) {
    const text = await readText(datasheet);
    boxIds.push(/^id: (\S+)$/m.exec(text)?.[1]);
    assert.match(text, /^version: "?\d+\.\d+\.\d+"?$/m, `${datasheet} states no version`);
    assert.ok(yardFiles.includes(datasheet.replace("datasheet.md", "brochure.md")), `${datasheet} has no brochure`);
  }
  assert.ok(boxIds.length > 0);
  assert.deepEqual(boxIds.sort(), publicIds.toSorted());
  assert.deepEqual(bundledIds.filter((id) => !publicIds.includes(id)), []);
});

test("the licence is here", async () => {
  assert.match(await readText("LICENSE"), /Apache License\s+Version 2\.0/);
});

test("every link to another file leads somewhere", async () => {
  const brokenLinks = [];
  for (const file of markdownFiles.filter((name) => !name.includes(STARTER_FILES_SEGMENT))) {
    const prose = (await readText(file)).replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
    for (const [, link] of prose.matchAll(RELATIVE_LINK_PATTERN)) {
      const target = path.posix.join(path.posix.dirname(file), link);
      if (!(await exists(target))) brokenLinks.push(`${file} -> ${link}`);
    }
  }
  assert.deepEqual(brokenLinks, []);
});

test("every script can be read by Node.js", async () => {
  const scripts = yardFiles.filter((file) => file.endsWith(".mjs"));
  await Promise.all(scripts.map((script) => execFileAsync(process.execPath, ["--check", path.join(ROOT, script)])));
});

for (const scenario of yardFiles.filter((file) => file.endsWith(".scenario.mjs"))) {
  test(`the skill works in an empty folder: ${path.basename(scenario, ".scenario.mjs")}`, async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "public-boxes-"));
    try {
      const { runScenario } = await import(pathToFileURL(path.join(ROOT, scenario)).href);
      await runScenario({ tempDir, skillDir: path.resolve(ROOT, path.dirname(scenario), "../..") });
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
}
