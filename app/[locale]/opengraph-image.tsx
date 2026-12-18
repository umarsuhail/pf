import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getYearsOfExperience } from "../data/profile";

// The card a link to the site unfolds into on LinkedIn, WhatsApp, Slack and
// X. Before this there was none, so a shared link was a bare URL. Everything
// on it traces to profile.ts and sections.ts: name, role, city, years and the
// core stack. English in every locale, since the default font has no Arabic.
export const alt =
  "Umar Suhail, Lead Frontend Engineer in Abu Dhabi: React, Next.js and TypeScript";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SKY = "#7dd3fc";

export default async function Image() {
  const portrait = await readFile(join(process.cwd(), "public/images/me-s.jpg"));
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;
  const years = getYearsOfExperience();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background:
            "radial-gradient(circle at 15% 20%, #0c4a6e 0%, #020617 55%, #020617 100%)",
          color: "#e2e8f0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 72px",
            width: 780,
          }}
        >
          <div style={{ fontSize: 26, color: SKY, letterSpacing: 4 }}>
            ABU DHABI, UAE
          </div>
          <div style={{ fontSize: 84, fontWeight: 700, marginTop: 12, color: "#f8fafc" }}>
            Umar Suhail
          </div>
          <div style={{ fontSize: 40, marginTop: 8 }}>Lead Frontend Engineer</div>
          <div style={{ fontSize: 28, marginTop: 28, color: "#94a3b8" }}>
            {`${years}+ years · React · Next.js · TypeScript`}
          </div>
          <div style={{ fontSize: 28, marginTop: 6, color: "#94a3b8" }}>
            Enterprise dashboards and real-time monitoring
          </div>
          <div style={{ fontSize: 26, marginTop: 40, color: SKY }}>umar.website</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
          <img
            src={portraitSrc}
            width={330}
            height={440}
            alt=""
            style={{ borderRadius: 24, objectFit: "cover", border: `3px solid ${SKY}` }}
          />
        </div>
      </div>
    ),
    size,
  );
}
