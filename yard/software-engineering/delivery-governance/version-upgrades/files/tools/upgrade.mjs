#!/usr/bin/env node
// Takes one step to the next version and changes the code that the step breaks, as far as a tool can.
// Usage: node tools/upgrade.mjs spring | angular
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const POM = "backend/pom.xml";
const PACKAGE = "frontend/package.json";
const REWRITE_PLUGIN = "org.openrewrite.maven:rewrite-maven-plugin:6.46.1:run";
const REWRITE_SPRING = "org.openrewrite.recipe:rewrite-spring:6.37.1";
const SPRING_PARENT = "groupId=org.springframework.boot,artifactId=spring-boot-starter-parent";
const LAST_THREE = "3.5";
const TOGETHER_WITH_CORE = ["@angular/cdk", "@angular/material", "angular-eslint"];
const UNRESOLVED_VERSION_REGEX = /<version>[\d.]+x<\/version>/;

function run(command, args, folder) {
  console.log(`${folder}: ${command} ${args.join(" ")}`);
  // npm and npx are scripts on Windows, which only start through a shell. No argument comes from outside this file.
  const { status, error } = spawnSync(command, args, { cwd: folder, stdio: "inherit", shell: process.platform === "win32" });
  if (error || status !== 0) throw new Error(`${command} did not finish. Look above, and undo with: git restore .`);
}

function readSpringVersion() {
  const version = /<artifactId>spring-boot-starter-parent<\/artifactId>\s*<version>(\d+\.\d+)\.[^<]+</.exec(readFileSync(POM, "utf8"))?.[1];
  if (!version) throw new Error(`${POM} names no version of spring-boot-starter-parent.`);
  return version;
}

/** The free recipes know 3.x and the step to 4.0. Later steps within 4 change the version, and the build shows the rest. */
function chooseSpringStep(version) {
  const [major, minor] = version.split(".").map(Number);
  const recipes = ["--define", `rewrite.recipeArtifactCoordinates=${REWRITE_SPRING}`];
  if (major === 3 && version !== LAST_THREE) {
    return { next: LAST_THREE, args: [...recipes, "--define", "rewrite.activeRecipes=org.openrewrite.java.spring.boot3.UpgradeSpringBoot_3_5"] };
  }
  if (major === 3) {
    return { next: "4.0", args: [...recipes, "--define", "rewrite.activeRecipes=org.openrewrite.java.spring.boot4.UpgradeSpringBoot_4_0"] };
  }
  if (major !== 4) throw new Error(`No step is known from Spring Boot ${version}.`);
  const next = `${major}.${minor + 1}`;
  return { next, args: ["--define", "rewrite.activeRecipes=org.openrewrite.maven.UpgradeParentVersion", "--define", `rewrite.options=${SPRING_PARENT},newVersion=${next}.x`] };
}

function upgradeSpring() {
  const before = readSpringVersion();
  const { next, args } = chooseSpringStep(before);
  run(process.platform === "win32" ? "mvnw.cmd" : "./mvnw", ["--batch-mode", "--no-transfer-progress", REWRITE_PLUGIN, ...args], path.dirname(POM));
  // Happens when the Maven repository refused an answer. OpenRewrite keeps that in ~/.rewrite-cache.
  if (UNRESOLVED_VERSION_REGEX.test(readFileSync(POM, "utf8"))) {
    throw new Error(`${POM} holds a version that ends in x. Run git restore ., delete ~/.rewrite-cache and try again.`);
  }
  if (readSpringVersion() !== next) throw new Error(`Spring Boot ${before} stays: ${next} was not found. Either it is not released, or the Maven repository did not answer; then try again later.`);
  return { before, next, check: "./mvnw --batch-mode verify" };
}

function upgradeAngular() {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(readFileSync(PACKAGE, "utf8"));
  const installed = { ...dependencies, ...devDependencies };
  const before = Number(/\d+/.exec(installed["@angular/core"] ?? "")?.[0]);
  if (!before) throw new Error(`${PACKAGE} names no version of @angular/core.`);
  const next = before + 1;
  const names = ["@angular/core", "@angular/cli", ...TOGETHER_WITH_CORE.filter((name) => name in installed)];
  run("npx", ["ng", "update", ...names.map((name) => `${name}@${next}`)], path.dirname(PACKAGE));
  return { before, next, check: "npm run verify" };
}

const STEPS = { spring: { file: POM, upgrade: upgradeSpring }, angular: { file: PACKAGE, upgrade: upgradeAngular } };

function main(name) {
  const step = STEPS[name];
  if (!step) throw new Error("Usage: node tools/upgrade.mjs spring | angular");
  if (!existsSync(step.file)) throw new Error(`${step.file} is missing.`);
  const { status, stdout } = spawnSync("git", ["status", "--porcelain"], { encoding: "utf8" });
  if (status !== 0 || stdout) throw new Error("Commit or put away your changes first, so that the step can be read and undone alone.");
  const { before, next, check } = step.upgrade();
  console.log(`\n${name} ${before} -> ${next}. Read git diff, then run "${check}" and repair what is left. Commit before the next step.`);
}

try {
  main(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
