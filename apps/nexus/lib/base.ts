/* The path Nexus is mounted under on the portfolio's domain (see next.config.ts).
   Next prefixes its own assets, <Link> and metadata files with it; anything that
   builds a root-relative URL by hand — fetches, <img> and Image() sources, model
   files — goes through withBase, or it asks the portfolio for a file it does not have. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function withBase(url: string): string {
  if (!BASE_PATH || !url.startsWith('/') || url.startsWith('//')) return url
  if (url === BASE_PATH || url.startsWith(`${BASE_PATH}/`)) return url
  return `${BASE_PATH}${url}`
}
