import type { NextConfig } from 'next'

/* Nexus is served under /nexus on umar.website, so it is built with that base
   path. Two ways it gets there:
   - Static (production): NEXUS_EXPORT=1 exports the site as plain files, and
     the portfolio's build copies them into its own public/nexus
     (scripts/build-nexus-static.mjs). One deployment serves both.
   - Zone (development, or a separate deployment): the portfolio rewrites
     /nexus/* to this app's server (NEXUS_URL, default localhost:3020).
   Set NEXUS_BASE_PATH to '' to run it on a domain of its own. */
const basePath = process.env.NEXUS_BASE_PATH ?? '/nexus'
const exporting = process.env.NEXUS_EXPORT === '1'

const config: NextConfig = {
  reactStrictMode: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(exporting && {
    output: 'export',
    // Its own folder, so it never touches the dev server's .next; with
    // output: "export" this is also where the exported site is written.
    distDir: '.next-export',
    images: { unoptimized: true },
    // On Vercel, Next writes content-hashed chunks to _next/static/immutable/,
    // a folder Vercel reserves for the deploying framework's own files. Copied
    // into the portfolio's public/nexus these are not the portfolio's files,
    // and Vercel refuses the whole deployment ("missing from the build's
    // immutable.json manifest"). Plain static chunks serve the same.
    supportsImmutableAssets: false,
  }),
}

export default config
