import { createSerwistRoute } from "@serwist/turbopack";
import { spawnSync } from "node:child_process";

const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout.trim() ||
  crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    additionalPrecacheEntries: [{ url: "/~offline", revision }],
    swSrc: "app/sw.ts",
    // Precache the app shell only. The default glob also takes every file in
    // public/ — music, the resume PDF, full-size artwork, ~14 MB in all — and
    // the worker installs on the first visit, so all of it was being
    // downloaded while the loader was still assembling the mark. Public
    // assets are cached at runtime by `defaultCache` as the flight asks for
    // them, which is also when they are actually needed offline.
    globPatterns: [
      ".next/static/**/*.{js,css}",
      "public/{pwa-icon-192,pwa-icon-512,apple-touch-icon}.png",
    ],
    useNativeEsbuild: true,
  });
