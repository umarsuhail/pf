import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

// Nexus (apps/nexus) is a zone of this site: a separate Next app, built with
// basePath "/nexus", that the portfolio serves at /nexus by rewriting to it.
// In production set NEXUS_URL to the Nexus deployment (on Vercel: its own
// project, Root Directory apps/nexus). Without it a production build has
// nowhere to send /nexus, so the rewrite is left out and the path is a plain
// 404 rather than a 500 from proxying to a localhost that is not there.
const NEXUS_URL = (
  process.env.NEXUS_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3020")
).replace(/\/$/, "");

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
    if (!NEXUS_URL) return [];
    return [
      { source: "/nexus", destination: `${NEXUS_URL}/nexus` },
      { source: "/nexus/:path+", destination: `${NEXUS_URL}/nexus/:path+` },
    ];
  },
};

export default withSerwist(nextConfig);
