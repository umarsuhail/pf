import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { YEARS } from "../data/profile";

// The card a recruiter sees when the link is pasted into LinkedIn, WhatsApp,
// Slack or email. It has to say who, what and where before anyone clicks, so
// it carries the role and the stack in plain words rather than the flight's
// artwork. Every line on it is already stated in app/data/sections.ts.
export const alt = "Umar Suhail, Lead Frontend Engineer in Abu Dhabi: React, Next.js, TypeScript";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = readFile(join(process.cwd(), "public/images/me-s.jpg")).then(
  (data) => `data:image/jpeg;base64,${data.toString("base64")}`,
);

export default async function Image() {
  const src = await portrait;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(135deg, #020617 0%, #0b1730 60%, #0e2a3a 100%)",
          color: "#e2e8f0",
          padding: "64px 72px",
          gap: 56,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 28, color: "#7dd3fc", letterSpacing: 4, textTransform: "uppercase" }}>
            Open to senior &amp; lead roles
          </div>
          <div style={{ fontSize: 84, fontWeight: 700, color: "#f8fafc", marginTop: 18, lineHeight: 1.05 }}>
            Umar Suhail
          </div>
          <div style={{ fontSize: 44, color: "#cbd5e1", marginTop: 14 }}>Lead Frontend Engineer</div>
          <div style={{ fontSize: 30, color: "#94a3b8", marginTop: 28, lineHeight: 1.4 }}>
            {`${YEARS}+ years · React · Next.js · TypeScript`}
          </div>
          <div style={{ fontSize: 30, color: "#94a3b8", lineHeight: 1.4 }}>
            Enterprise dashboards · Biometric platforms
          </div>
          <div style={{ fontSize: 28, color: "#7dd3fc", marginTop: 32 }}>umar.website · Abu Dhabi, UAE</div>
        </div>
        <img
          src={src}
          alt=""
          width={330}
          height={440}
          style={{ borderRadius: 28, objectFit: "cover", border: "4px solid #7dd3fc" }}
        />
      </div>
    ),
    size,
  );
}
