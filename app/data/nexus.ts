// NEX.US — the UI work, served at /nexus as its own app (apps/nexus, a zone of
// this site: see next.config.ts). The names and lines below are copied from
// apps/nexus/lib/site.ts, which is where Umar writes them; keep the two in step
// rather than importing across apps, so neither build depends on the other.
export const NEXUS_PATH = "/nexus";

export const nexus = {
  name: "NEX.US",
  apps: [
    {
      title: "Animator",
      summary: "Animate SVGs on a timeline in your browser, then take the code with you.",
      stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      title: "Dotmotion",
      summary: "Build motion out of dots and particles. Start from a preset or from nothing.",
      stack: ["Next.js", "TypeScript"],
    },
    {
      title: "native-kit",
      summary: "Modern components for Next.js and React Native that share one design language.",
      stack: ["React", "TypeScript", "Tailwind CSS", "React Native"],
    },
  ],
} as const;
