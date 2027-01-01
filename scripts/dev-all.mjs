// `npm run dev` runs the portfolio and Nexus together, because /nexus on the
// portfolio is a rewrite to the Nexus server (see next.config.ts): with only
// the portfolio up, /nexus answers 500.
import { spawn } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const children = [
  spawn(npm, ["run", "dev:portfolio"], { stdio: "inherit", shell: process.platform === "win32" }),
  spawn(npm, ["run", "dev:nexus"], { stdio: "inherit", shell: process.platform === "win32" }),
];

let stopping = false;
const stop = (code = 0) => {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  process.exitCode = code;
};
for (const child of children) child.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
