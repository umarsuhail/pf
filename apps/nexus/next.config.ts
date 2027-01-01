import type { NextConfig } from 'next'

/* Nexus is a zone of the portfolio (Next multi-zones): the portfolio rewrites
   /nexus/* to this app, so it is served under that path here too. Set
   NEXUS_BASE_PATH to '' to run it on a domain of its own. */
const basePath = process.env.NEXUS_BASE_PATH ?? '/nexus'

const config: NextConfig = {
  reactStrictMode: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
}

export default config
