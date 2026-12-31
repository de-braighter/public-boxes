#!/usr/bin/env node
// Brings one image into the environment that DOCKER_HOST names. When it does not get healthy, the previous one returns.
// Usage: node tools/deploy.mjs <image>@sha256:<digest>
import { spawnSync } from "node:child_process";

const PINNED_IMAGE_REGEX = /^[a-z0-9][a-z0-9._:/-]*@sha256:[0-9a-f]{64}$/;
const COMPOSE = ["compose", "--file", "deploy/compose.yaml"];
const WAIT_SECONDS = 180;

function readFromDocker(args, image) {
  const { status, stdout, stderr } = spawnSync("docker", args, { encoding: "utf8", env: { ...process.env, IMAGE: image } });
  if (status !== 0) throw new Error(`docker ${args.join(" ")} failed: ${stderr}`);
  return stdout.trim();
}

/** Asks the environment itself, so nobody has to keep a list of what runs where. */
function readRunningImage(image) {
  const container = readFromDocker([...COMPOSE, "ps", "--all", "--quiet", "app"], image);
  return container ? readFromDocker(["container", "inspect", "--format", "{{.Config.Image}}", container], image) : undefined;
}

function start(image) {
  const args = [...COMPOSE, "up", "--detach", "--wait", "--wait-timeout", String(WAIT_SECONDS), "--remove-orphans"];
  return spawnSync("docker", args, { stdio: "inherit", env: { ...process.env, IMAGE: image } }).status === 0;
}

function showLog(image) {
  spawnSync("docker", [...COMPOSE, "logs", "--tail", "50", "app"], { stdio: "inherit", env: { ...process.env, IMAGE: image } });
}

function deploy(image) {
  const previousImage = readRunningImage(image);
  console.log(`Previous image: ${previousImage ?? "none"}`);
  if (start(image)) {
    console.log(`Now running: ${image}`);
    return true;
  }
  showLog(image);
  if (!previousImage || previousImage === image) {
    console.error(`${image} is not healthy, and there is no other image to return to.`);
  } else if (start(previousImage)) {
    console.error(`${image} is not healthy. The previous image runs again: ${previousImage}`);
  } else {
    console.error(`${image} is not healthy, and ${previousImage} does not start either. A person must look now.`);
  }
  return false;
}

const [image = ""] = process.argv.slice(2);
if (!PINNED_IMAGE_REGEX.test(image)) {
  console.error("Name the image with its digest: node tools/deploy.mjs ghcr.io/team/shop@sha256:...");
  process.exitCode = 2;
} else {
  process.exitCode = deploy(image) ? 0 : 1;
}
