import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

// Nexus (apps/nexus) is served at /nexus, built with basePath "/nexus".
// - Production: `npm run build` exports it as static files into public/nexus
//   (scripts/build-nexus-static.mjs, from prebuild), and the two rewrites
//   below map its page URLs onto those files. One deployment serves both.
// - Development, or NEXUS_URL set: /nexus/* is rewritten to a running Nexus
//   server instead (a Next multi-zone; `npm run dev` starts one on :3020).
const NEXUS_URL = (
  process.env.NEXUS_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3020")
).replace(/\/$/, "");

const nexusRewrites = NEXUS_URL
  ? [
      { source: "/nexus", destination: `${NEXUS_URL}/nexus` },
      { source: "/nexus/:path+", destination: `${NEXUS_URL}/nexus/:path+` },
    ]
  : [
      // Everything else (scripts, models, images) is a real file under
      // public/nexus and is served as one.
      { source: "/nexus", destination: "/nexus/index.html" },
      { source: "/nexus/studio", destination: "/nexus/studio.html" },
    ];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Keep prefetching the localized page for each link.
  partialPrefetching: false,
  images: {
    // Next 16 defaults this to [75] and refuses any other value outright —
    // a `quality` prop the list does not contain does not fall back, the
    // optimizer just returns nothing and the image never loads. 55 is here
    // for the loader's bg.jpg, which sits behind a scrim running from 0.42
    // opacity to solid and is the other high-priority image racing the LCP
    // element for the connection.
    qualities: [55, 75],
  },
  async rewrites() {
    return nexusRewrites;
  },
};

export default withSerwist(nextConfig);
