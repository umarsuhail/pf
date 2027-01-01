
import { NARRATION_SCRIPT } from "./narration";

export const contactMethods = [
  { label: "Email", value: "umarsuhail112@gmail.com", href: "mailto:umarsuhail112@gmail.com", featured: true },
  { label: "Phone", value: "+971 551 912 074", href: "tel:+971551912074", featured: true },
  { label: "Phone", value: "+971 568 323 258", href: "tel:+971568323258" },
  { label: "Phone", value: "+91 949 765 6243", href: "tel:+919497656243" },
  { label: "LinkedIn", value: "linkedin.com/in/umar-suhail", href: "https://linkedin.com/in/umar-suhail", featured: true },
  { label: "GitHub", value: "github.com/umarsuhail", href: "https://github.com/umarsuhail" },
  { label: "Instagram", value: "instagram.com/umarsuhail__", href: "https://instagram.com/umarsuhail__" },
] as const;

export type FlightCard = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  details: string[];
  cta: string;
  align: "left" | "right";
  x: number;
  width: string;
  tone: "light" | "dark";
  image?: string;
  projects?: {
    title: string;
    description: string;
    // Optional on purpose. A project without artwork yet draws its own panel
    // (see ProjectStackShowcase) rather than pointing at a file that is not
    // there — four of these were paths to deleted or never-added images, and
    // each one rendered as an empty box plus a 404 on every page load.
    image?: string;
    imageFit?: "contain";
    // More screens for the dossier's gallery, after `image`. Put the files in
    // public/projects/<project>/ and list them here; a project with none
    // simply shows no gallery.
    screenshots?: { src: string; alt: string }[];
    category: string;
    stack: string[];
    href?: string;
  }[];
  timeline?: {
    company: string;
    role: string;
    period: string;
    location: string;
    summary: string;
    // `start`/`end` are the machine-readable half of `period`, as YYYY-MM.
    // `period` stays because it is the line a reader sees; these exist so the
    // timeline can lay entries out against a real time axis rather than
    // spacing them evenly, which is what makes a four-year run look like four
    // years. `end: null` means still there.
    start: string;
    end: string | null;
    // What was actually shipped. Kept separate from `summary` so the UI can
    // show the one-liner collapsed and the detail on demand.
    highlights?: string[];
    stack?: string[];
    projects?: { name: string; note: string }[];
  }[];
};

export const cards: FlightCard[] = [
  {
    id: "home",
    eyebrow: "01 / Hello",
    title: "",
    description: NARRATION_SCRIPT,
    details: [
      "Next.js developer and frontend developer based in Abu Dhabi",
      "Originally from Thrissur, Kerala",
      "Specialises in UI/UX design and frontend architecture",
      "Also searched as Umer Suhail, Omer Suhail, and Umar Sohail",
      "Stats: 8+ years experience, 6+ projects delivered, 1M+ transactions monitored, 50+ tenant configurations",
    ],
    cta: "Profile Details",
    align: "left",
    x: -80,
    width: "clamp(420px, 58vw, 900px)",
    tone: "light",
  },
  {
    id: "skills",
    eyebrow: "02 / Skills",
    title: "React, Next.js, TypeScript, UI/UX, and Performance",
    description:
      "I specialise in high-performance frontend architecture with React, Next.js, TypeScript, Redux Toolkit, and Tailwind CSS, design interfaces end-to-end in Figma and Adobe Creative Suite, and round it out with Node.js and MongoDB on the backend.",
    details: [
      "React JS — Expert",
      "Next.js — Expert",
      "TypeScript — Expert",
      "JavaScript — Expert",
      "HTML5 — Expert",
      "CSS3 — Expert",
      "Tailwind CSS — Expert",
      "Redux — Expert",
      "Zustand — Expert",
      "Material-UI — Expert",
      "Figma — Expert",
      "Adobe Photoshop — Expert",
      "Adobe Illustrator — Expert",
      "Adobe Premiere Pro — Intermediate",
      "Adobe After Effects — Intermediate",
      "Node.js — Intermediate",
      "MongoDB — Intermediate",
      "Git — Intermediate",
      "Docker — Intermediate",
    ],
    cta: "Skill Details",
    align: "left",
    x: -250,
    width: "clamp(400px, 54vw, 840px)",
    tone: "light",
  },
  {
    id: "projects",
    eyebrow: "03 / Projects",
    title: "Enterprise Products, Intelligent Platforms & Digital Experiences",
    description:
      "A selection of products I’ve designed and built across enterprise dashboards, biometric and identity platforms, AI-powered applications, workflow systems, and developer-focused tools — combining scalable frontend architecture with thoughtful, high-performance user experiences.",
    details: [
      "UAE ICP Dashboard: a multi-tenant RHServ monitoring dashboard for banks, telecoms and partners, built in a very short time (Next.js, React, TypeScript)",
      "Courier Monitoring Dashboard: assign a delivery to a courier, follow the journey in real time, verify identity with face recognition KYC, and track it to delivered",
      "Dashboard v2 — Transaction & Revenue Monitoring: migrated a legacy Angular multi-tenant dashboard to Next.js + TypeScript, with role/permission access, KYC workflows, and billing analytics (Next.js, React, TypeScript, Node.js, Docker)",
      "AI Chatbots: AI-powered chatbot interfaces and a real-time monitoring dashboard for accident assessment and reporting (React.js, JavaScript, HTML, CSS, Bootstrap)",
      "Loyalty Platform: a high-performance Next.js app built to boost customer engagement and retention (Next.js, TypeScript, Tailwind CSS)",
      "Get-Life: dynamic UI components and pages for GetLife Insurance UK (Gatsby.js, TypeScript, Tailwind CSS)",
      "U.S. Insurance Platform: UI components and pages for a leading U.S.-based insurance company (React.js, Node.js, Redux-saga, Bootstrap)",
      "Portfolio: interactive scroll-driven portfolio experience",
    ],
    cta: "Project Details",
    align: "right",
    x: 260,
    width: "clamp(420px, 60vw, 950px)",
    tone: "dark",
    projects: [
      {
        title: "UAE ICP Dashboard",
        description:
          "A multi-tenant RHServ dashboard for UAE ICP — one port across 50+ banks, telecoms and partners — built in a very short time.",
        image: "/icpdb.png",
        imageFit: "contain",
        category: "Dashboards",
        stack: ["Next.js", "React", "TypeScript"],
      },
      {
        title: "Courier Monitoring Dashboard",
        description:
          "A real-time dashboard for deliveries: assign a job to a courier, follow the journey live, verify identity with face recognition KYC, and track it through to delivered.",
        category: "Dashboards",
        // Umar has not named the stack yet. Leave it empty rather than guess.
        stack: [],
      },
      {
        title: "Enterprise Dashboard — Transaction & Revenue Monitoring",
        description:
          "A multi-tenant analytics dashboard for real-time transaction monitoring, revenue tracking, and advanced reporting.",
        category: "Dashboards",
        stack: ["Next.js", "React", "TypeScript", "Node.js"],
      },
      {
        title: "Telecom Transaction Monitoring Dashboard",
        description:
          "A real-time dashboard for monitoring telecom transactions — live volumes, sales and revenue trends, and at-a-glance operational KPIs.",
        category: "Dashboards",
        stack: ["React", "TypeScript", "Data Visualization"],
      },
      {
        title: "Biometric Identity & Recognition Platform",
        description:
          "AI-powered face recognition system with real-time biometric monitoring, computer vision integrations, and modern UI/UX.",
        category: "AI/ML",
        stack: ["Next.js", "React", "TypeScript", "Computer Vision"],
      },
      {
        title: "AI-Powered Visual Assistant",
        description:
          "A real-time monitoring dashboard for automated accident assessment, pairing computer vision with visual reporting.",
        category: "AI/ML",
        stack: ["React.js", "JavaScript", "HTML/CSS", "Bootstrap"],
      },
      {
        title: "Tenant & Configuration Management Platform",
        description:
          "A dynamic platform for tenant onboarding, configuration workflows, and role-based access management.",
        category: "Enterprise",
        stack: ["Next.js", "TypeScript", "Node.js"],
      },
      {
        title: "AI Chatbot & Monitoring Systems",
        description:
          "AI-powered chatbot interfaces paired with a real-time monitoring dashboard for operational reporting.",
        category: "Productivity",
        stack: ["React.js", "JavaScript", "Socket.io"],
      },
      {
        title: "Resume & Career Tools",
        description:
          "ATS-friendly resume builder with live editing, styling, preview, and PDF/TeX export.",
        category: "Tools",
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "LaTeX"],
        ...(process.env.NEXT_PUBLIC_ATS_STUDIO_URL
          ? { href: process.env.NEXT_PUBLIC_ATS_STUDIO_URL }
          : {}),
      },
    ],
  },
  {
    id: "experience",
    eyebrow: "04 / Experience",
    title: "Professional Experience Across UAE and India",
    description:
      "A track record of delivering impactful frontend solutions across biometric systems, large-scale SaaS platforms, enterprise web apps, and reusable UI component libraries.",
    details: [
      "Emirates Face Recognition, Application Developer, Nov 2024 - Present, Abu Dhabi: AI-powered face recognition systems and enterprise dashboards",
      "EFR: biometric face recognition platform for UAE government and enterprise clients; cut initial bundle size by over 30%; reusable React component library and design tokens",
      "Epixel Solutions, Development Team Lead, Nov 2022 - May 2024, Kochi: led frontend delivery for Retyn, a customer relationship platform",
      "Epixel: led a frontend team of 5+ engineers on Retyn, a SaaS platform serving thousands of concurrent users; Jenkins CI cut regression cycles by ~40%; mentored developers and set coding standards",
      "Aspire Systems, Software Engineer, Nov 2020 - Oct 2022, Kochi: led the React/Next.js rebuild of a U.S. insurer's legacy application (WCAG 2.1 AA); 80%+ test coverage on core modules",
      "Uvionics Tech India Pvt Ltd, UI Developer, Aug 2018 - Nov 2020, Koratty: industrial IoT dashboards with real-time sensor data, charts and alerts in React",
    ],
    cta: "View Timeline",
    align: "left",
    x: -290,
    width: "clamp(390px, 52vw, 800px)",
    tone: "dark",
    timeline: [
      {
        company: "Emirates Face Recognition",
        role: "Application Developer",
        period: "Nov 2024 \u2013 Present",
        start: "2024-11",
        end: null,
        location: "Abu Dhabi",
        summary:
          "Frontend for a biometric face recognition platform used across UAE government and enterprise clients: multi-tenant dashboards, real-time monitoring, and a shared React component library.",
        highlights: [
          "Cut initial bundle size by over 30% with code splitting, lazy loading and memoisation.",
          "Built multi-tenant dashboards serving 50+ tenants from a single application, with real-time biometric transaction monitoring.",
          "Architected reusable React component libraries and design tokens shared across product surfaces.",
          "Integrated real-time data streams and REST APIs with robust error handling and optimistic UI.",
        ],
        stack: ["Next.js", "React", "TypeScript", "Computer Vision"],
      },
      {
        company: "Epixel Solutions",
        role: "Development Team Lead",
        period: "Nov 2022 \u2013 May 2024",
        start: "2022-11",
        end: "2024-05",
        location: "Kochi",
        summary:
          "Led a frontend team of 5+ engineers on Retyn, a large-scale customer relationship platform with tiered access across a three-level hierarchy, serving thousands of concurrent users.",
        highlights: [
          "Introduced Jenkins CI for linting, unit tests and build checks, cutting regression cycles by ~40%.",
          "Owned frontend architecture: Redux Toolkit state, routing conventions and the shared component system.",
          "Rebuilt critical dashboard modules in Next.js (SSR and SSG), improving SEO and time-to-interactive.",
          "Ran code reviews, set coding standards and mentored developers on TypeScript and testing.",
        ],
        stack: ["Next.js", "React", "TypeScript", "Node.js"],
      },
      {
        company: "Aspire Systems",
        role: "Software Engineer",
        period: "Nov 2020 \u2013 Oct 2022",
        start: "2020-11",
        end: "2022-10",
        location: "Kochi",
        summary:
          "Enterprise React applications for global clients, including the frontend rebuild of a U.S. insurer's legacy application.",
        highlights: [
          "Led the frontend rebuild of a U.S. insurer's legacy application in React and Next.js, to WCAG 2.1 AA.",
          "Kept unit and integration test coverage above 80% on core modules with Jest and React Testing Library.",
          "Built reusable Material-UI components that sped up feature delivery across projects.",
        ],
        stack: ["React", "Redux", "JavaScript", "REST"],
      },
      {
        company: "Uvionics Tech India Pvt Ltd",
        role: "UI Developer",
        period: "Aug 2018 \u2013 Nov 2020",
        start: "2018-08",
        end: "2020-11",
        location: "Koratty",
        summary: "Responsive web UIs for industrial IoT dashboards, from design mockups to React.",
        highlights: [
          "Rendered real-time sensor data, charts and alerts from REST APIs in React.",
          "Worked with embedded engineers so the UI reflected device state accurately.",
          "Designed UI/UX mockups in Photoshop and Illustrator, then built them.",
        ],
        stack: ["React", "JavaScript", "HTML/CSS", "Bootstrap"],
      },
    ],
  },
  {
    id: "contact",
    eyebrow: "05 / Contact",
    title: "Hiring a Senior or Lead Frontend Engineer? Let's Talk.",
    description:
      "I'm open to senior and lead frontend roles, and to dashboard and web-app projects. I'm based in Abu Dhabi. Call, email, or message me on LinkedIn, and my résumé is one click away.",
    details: [
      ...contactMethods.map(({ label, value }) => `${label}: ${value}`),
      "Values: innovation, collaboration, excellence, learning",
      "Interests: cricket, music, photography",
    ],
    cta: "Get In Touch",
    align: "left",
    x: -220,
    width: "clamp(420px, 58vw, 940px)",
    tone: "dark",
  },
];

export const sectionProgressMap: Record<string, number> = {
  home: 0,
  skills: 0.17,
  projects: 0.68,
  experience: 0.8,
  contact: 0.92,
};

export const cardGradients = [
  "var(--flight-card-home)",
  "var(--flight-card-skills)",
  "var(--flight-card-projects)",
  "var(--flight-card-experience)",
  "var(--flight-card-contact)",
  "var(--flight-card-projects)",
  "var(--flight-card-experience)",
];
