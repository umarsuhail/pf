// Builds Nexus (apps/nexus) as static files into public/nexus, so the
// portfolio's own deployment serves umar.website/nexus — no second project,
// no NEXUS_URL. Runs from `prebuild`. Skipped when NEXUS_URL is set, because
// then /nexus is a rewrite to a running Nexus instead (see next.config.ts).
//
// The one thing a static export cannot hold is app/api/models: it saves
// models chosen in the studio, which only works on a machine with the repo
// anyway (the README says a deployed studio can open models but not save
// them). It is moved aside for the export and always put back.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.NEXUS_URL) {
  console.log("[nexus] NEXUS_URL is set; /nexus is a rewrite, skipping the static build.");
  process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "apps", "nexus");
const api = join(app, "app", "api");
const apiAside = join(app, ".api-aside");
// With output: "export", Next writes the site into distDir (.next-export).
const out = join(app, ".next-export");
const target = join(root, "public", "nexus");

if (existsSync(apiAside)) {
  // A previous run died between the move and the restore.
  if (!existsSync(api)) renameSync(apiAside, api);
  else rmSync(apiAside, { recursive: true, force: true });
}

let status = 1;
renameSync(api, apiAside);
try {
  const result = spawnSync("npx", ["next", "build"], {
    cwd: app,
    stdio: "inherit",
    env: { ...process.env, NEXUS_EXPORT: "1" },
    shell: process.platform === "win32",
  });
  status = result.status ?? 1;
} finally {
  renameSync(apiAside, api);
}

if (status !== 0) {
  console.error("[nexus] static build failed");
  process.exit(status);
}

// Vercel reserves _next/static/immutable/ for the deploying framework's own
// output and rejects a deployment with any other file in such a folder, after
// the build has otherwise passed. Catch it here, where the message is clear.
const reserved = readdirSync(out, { recursive: true }).filter((file) =>
  String(file).split(sep).join("/").includes("_next/static/immutable/"),
);
if (reserved.length) {
  console.error(
    `[nexus] the export has ${reserved.length} file(s) under _next/static/immutable/, ` +
      "which Vercel refuses to deploy from public/. Keep supportsImmutableAssets: false " +
      "in apps/nexus/next.config.ts.",
  );
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(out, target, { recursive: true });
console.log(`[nexus] exported to public/nexus`);
