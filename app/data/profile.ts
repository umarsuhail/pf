
export const skills = [
  { name: "React JS", level: "Expert" },
  { name: "Next.js", level: "Expert" },
  { name: "TypeScript", level: "Expert" },
  { name: "JavaScript", level: "Expert" },
  { name: "HTML5", level: "Expert" },
  { name: "CSS3", level: "Expert" },
  { name: "Tailwind CSS", level: "Expert" },
  { name: "Redux", level: "Expert" },
  { name: "Node.js", level: "Intermediate" },
  { name: "Material-UI", level: "Expert" },
  { name: "Git", level: "Intermediate" },
];

export const projects = [
  {
    name: "Courier Monitoring Dashboard",
    about:
      "Built a real-time courier monitoring dashboard. A delivery is assigned to a person, their journey is monitored live, identity is verified with face recognition KYC, and the delivery is tracked through to delivered.",
    stacks: [],
  },
  {
    name: "Dashboard v2 — Transaction & Revenue Monitoring",
    about:
      "Led migration of a legacy Angular multi-tenant transaction and operations dashboard into a fast, component-driven Next.js + TypeScript frontend. Implemented multi-tenant support, role/permission access, transaction monitoring, KYC workflows, billing analytics, secure document/media handling, and server-side APIs for exports and heavy operations.",
    stacks: ["Next.js", "React", "TypeScript", "Node.js", "Docker"],
  },
  {
    name: "AI Chatbots",
    about:
      "Developed AI-powered chatbot interfaces and a real-time monitoring dashboard using React.js, HTML5, and CSS to streamline accident assessment and reporting.",
    stacks: ["React.js", "JavaScript", "HTML", "CSS", "Bootstrap"],
  },
  {
    name: "Loyalty Platform",
    about:
      "Built a loyalty app with Next.js, focusing on a robust, high-performance platform to boost customer engagement and retention.",
    stacks: ["Next.js", "TypeScript", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    name: "Get-Life",
    about:
      "Designed and developed dynamic UI components and pages for GetLife Insurance UK using Gatsby.js, TypeScript, and Tailwind CSS.",
    stacks: ["Gatsby.js", "TypeScript", "Tailwind CSS"],
  },
  {
    name: "U.S. Insurance Platform",
    about:
      "Designed and developed dynamic UI components and pages for a leading U.S.-based insurance company using React.js, Node.js, Redux, and Bootstrap.",
    stacks: ["React.js", "Redux-saga", "HTML", "CSS", "Bootstrap"],
  },
];

export const CAREER_START_DATE = new Date("2018-08-01");

export function getYearsOfExperience(): number {
  const years =
    (Date.now() - CAREER_START_DATE.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.floor(years);
}

// Whole years since the career start, worked out at build time so the copy
// never goes stale. Every "N+ years" on the site reads this, in all three
// languages. The narration (narration.ts) is recorded audio and says "over
// seven years" on its own, and exp3.png in CardPortal is drawn art.
export const YEARS = getYearsOfExperience();

export const experiences = [
  {
    title: "Application Developer",
    company: "Emirates Face Recognition",
    location: "Abu Dhabi, United Arab Emirates",
    period: "Nov 2024 - Present",
    description:
      "Building AI-powered face recognition systems and enterprise dashboards for biometric solutions.",
    achievements: [
      "Building the frontend of a biometric face recognition platform used across UAE government and enterprise clients",
      "Multi-tenant dashboards serving 50+ tenants from a single application, with real-time biometric transaction monitoring",
      "Cut initial bundle size by over 30% with code splitting, lazy loading and memoisation",
      "Architected reusable React component libraries and design tokens shared across product surfaces",
    ],
    technologies: ["React", "Next.js", "TypeScript", "Redux", "Tailwind CSS"],
  },
  {
    title: "Development Team Lead",
    company: "Epixel Solutions",
    location: "Kochi, Kerala",
    period: "Nov 2022 - May 2024",
    description:
      "Led frontend development team building MLM software solutions and enterprise web applications.",
    achievements: [
      "Led a frontend team of 5+ engineers on Epixel MLM Software, a SaaS platform serving thousands of concurrent users",
      "Introduced Jenkins CI for linting, unit tests and build checks, cutting regression cycles by ~40%",
      "Rebuilt critical dashboard modules in Next.js (SSR and SSG), improving SEO and time-to-interactive",
      "Mentored junior developers, ran code reviews and set coding standards",
    ],
    technologies: ["React", "Next.js", "TypeScript", "Redux", "Material-UI"],
  },
  {
    title: "Software Engineer",
    company: "Aspire Systems",
    location: "Kochi, Kerala",
    period: "Nov 2020 - Oct 2022",
    description:
      "Developed enterprise web applications and customer-facing solutions for global clients.",
    achievements: [
      "Built responsive web applications using React.js serving thousands of users",
      "Implemented state management solutions using Redux for complex application workflows",
      "Collaborated with cross-functional teams to deliver projects on tight deadlines",
      "Integrated RESTful APIs and third-party services into frontend applications",
    ],
    technologies: ["React", "JavaScript", "Redux", "Node JS", "Mongo DB"],
  },
  {
    title: "UI Developer",
    company: "Uvionics Tech India Pvt Ltd",
    location: "Koratty, India",
    period: "Aug 2018 - Nov 2020",
    description:
      "Started career building user interfaces and interactive web experiences for various clients.",
    achievements: [
      "Developed pixel-perfect UI components from design mockups using HTML, CSS, and JavaScript",
      "Built reusable component libraries improving development efficiency across projects",
      "Implemented responsive designs ensuring cross-browser compatibility",
      "Gained expertise in React.js and modern frontend development practices",
    ],
    technologies: ["React", "JavaScript", "HTML5", "CSS3", "Bootstrap"],
  },
];

export const aboutMe =
  `I'm Umar Suhail, a software developer from Thrissur, Kerala, currently based in Abu Dhabi, UAE. As a Lead Frontend Engineer with ${YEARS}+ years of experience, I build high-performance web applications at Emirates Face Recognition (EFR), Abu Dhabi. My career spans UI Developer at Uvionics Tech (India), Software Engineer at Aspire Systems (India), Development Team Lead at Epixel Solutions (India), and now Application Developer at EFR (UAE). I specialise in React, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, and UI/UX design with Figma and Adobe Creative Suite.`;

export const contact = {
  email: "umarsuhail112@gmail.com",
  linkedin: "linkedin.com/in/umar-suhail",
  github: "github.com/umarsuhail",
};
