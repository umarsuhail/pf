# Portfolio cleanup

Visitor-facing copy and artwork that was unfinished, or that showed work that is not this portfolio’s. Image files were unlinked, not deleted.

## Removed

- **Flight Booking Platform** — project card in `app/data/sections.ts`. The description was `PLACEHOLDER — describe this project.` and the stack was empty. Artwork remains at `public/space/flightbooking.png`.
- **Experience “Worked on” notes** — every timeline project note was a placeholder, so the lists were removed from Emirates Face Recognition, Epixel Solutions, Aspire Systems, and Uvionics. Role summaries, highlights, dates, and stacks stay.
  - Biometric Identity Platform — `PLACEHOLDER — describe this.`
  - Recognition Dashboard — `PLACEHOLDER — describe this.`
  - MLM Platform — `PLACEHOLDER — describe this.`
  - Tenant & Configuration Management — `PLACEHOLDER — describe this.`
  - Client Delivery Work — `PLACEHOLDER — name the engagements.`
  - Component Library — `PLACEHOLDER — describe this.`
- **Mission dossier placeholders** in `app/[section]/ProjectMissionLog.tsx`. Removed “To be added” for Role and Timeframe, and the chapters that only said “Case-study details pending Umar's notes.” (role, decisions, solution, results). The challenge chapter only repeated the project description, so it went with them.
- **Stock or mismatched project images**, unlinked from the project cards. The files are still in `public/`.
  - Enterprise Dashboard — `public/images/projects/4.png` (generic tablet mock)
  - Telecom Transaction Monitoring Dashboard — `public/sales-dashboard.png` (generic sales illustration)
  - AI-Powered Visual Assistant — `public/images/projects/5.png` (generic chart illustration)
  - Tenant & Configuration Management — `public/images/projects/3.png` (crypto market-cap graphic, not this product)
  - AI Chatbot & Monitoring Systems — `public/images/projects/2.png` (generic sales card, not this product)
- **Live link fallback** on Resume & Career Tools. It pointed at `http://localhost:3010` when `NEXT_PUBLIC_ATS_STUDIO_URL` was unset. The link now appears only when that URL is set.

## Edited

- Projects section intro — removed the stray extra period at the end.
- Projects detail line **Confidential** renamed to **U.S. Insurance Platform**, using the description already written for it (a leading U.S.-based insurance company). Same rename in `app/data/profile.ts`, which the assistant index reads.
- Projects detail line **Portfolio** — dropped “3D”. The flight is scroll-driven, not a 3D scene.
- Get-Life stack in `app/data/profile.ts` — was Angular.js / Bootstrap, which contradicted the same entry’s Gatsby.js, TypeScript, and Tailwind CSS description. Stack now matches that description.

## Left as-is

- UAE ICP Dashboard and `public/icpdb.png` — real project artwork.
- Loyalty Platform and Get-Life — descriptions are complete. They are still only in the projects detail list and the assistant index, not the mission log.
- Education line “2014 – incomplete” on the resume — a fact, not a placeholder. Not rewritten.
