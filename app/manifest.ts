import type { MetadataRoute } from "next";
import { SITE_FULL_NAME } from "./lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_FULL_NAME,
    short_name: "SpaceShip",
    description:
      `${SITE_FULL_NAME}. The interactive portfolio of Umar Suhail, Lead Frontend Engineer and Application Developer in Abu Dhabi.`,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#020617",
    icons: [
      {
        src: "/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
