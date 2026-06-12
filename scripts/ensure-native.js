#!/usr/bin/env node
/**
 * Rebuild better-sqlite3 only when the native binding is missing
 * or compiled for a different Node.js version.
 */
const { execSync } = require("child_process");
const path = require("path");

function needsRebuild() {
  try {
    require("better-sqlite3");
    return false;
  } catch {
    return true;
  }
}

if (needsRebuild()) {
  console.log("Rebuilding better-sqlite3 for Node", process.version, "...");
  execSync("npm rebuild better-sqlite3", {
    stdio: "inherit",
    cwd: path.join(__dirname, ".."),
  });
}
