// Runs after `next build`. On the host (PRUNE_AFTER_BUILD=1, set in Hostinger's environment variables) it removes
// development-only packages and the build cache, so each site keeps far fewer files (inodes) and less disk.
// Locally it does nothing: your dev tools stay installed.
import { execSync } from "node:child_process";
import { readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";

function count(dir) {
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      files += 1;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) bytes += statSync(p).size;
    }
  };
  walk(dir);
  return `${files.toLocaleString("en-US")} files, ${Math.round(bytes / 1e6)} MB`;
}

if (process.env.PRUNE_AFTER_BUILD !== "1") {
  console.log("post-build: PRUNE_AFTER_BUILD is not 1, keeping node_modules and the build cache.");
  process.exit(0);
}

console.log(`post-build: before — node_modules ${count("node_modules")}; .next ${count(".next")}`);
rmSync(path.join(".next", "cache"), { recursive: true, force: true });
execSync("npm prune --omit=dev --no-audit --no-fund", { stdio: "inherit" });
console.log(`post-build: after — node_modules ${count("node_modules")}; .next ${count(".next")}`);
