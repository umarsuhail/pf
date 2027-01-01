import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

// Nexus (apps/nexus) is a zone of this site: a separate Next app, built with
// basePath "/nexus", that the portfolio serves at /nexus by rewriting to it.
// In production point NEXUS_URL at wherever it runs (start:nexus, port 3020).
const NEXUS_URL = (process.env.NEXUS_URL || "http://localhost:3020").replace(/\/$/, "");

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
    return [
      { source: "/nexus", destination: `${NEXUS_URL}/nexus` },
      { source: "/nexus/:path+", destination: `${NEXUS_URL}/nexus/:path+` },
    ];
  },
};

export default withSerwist(nextConfig);
