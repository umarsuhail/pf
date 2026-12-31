/* Projects that are written but not on the site. Nothing imports this file, so none of it
   reaches visitors. To show one, move its block into `projects` in site.ts. */

import type { Project } from './site'

export const parked: Project[] = [
  {
    title: 'native-kit',
    summary: 'My own component kit. You copy the code into your project, so it is yours to change.',
    facts: [
      { label: 'Type', value: 'Own project' },
      { label: 'For', value: 'Next.js and Expo' },
    ],
    story: [
      {
        heading: 'Why',
        text: 'I wanted one design language for web and mobile, without a dependency that decides how my apps look.',
      },
      {
        heading: 'What is in it',
        text: 'More than 40 web components, 16 themes and three materials: solid, glass and frosted. A command-line tool adds the pieces you pick.',
      },
      {
        heading: 'Built with care',
        text: 'Text on every gradient theme is checked for contrast. Menus and popovers use the browser’s own top layer, so nothing cuts them off, and animations stop for people who prefer less motion.',
      },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'React Native'],
    href: 'https://github.com/umarsuhail/macos-app-workspace/tree/develop/apps/native-kit',
    tint: [0.45, 0.62, 1.0],
  },
  {
    title: 'Framer Animator',
    summary: 'A timeline editor in the browser that hands you clean code at the end.',
    facts: [
      { label: 'Type', value: 'Own project' },
      { label: 'Exports', value: 'HTML, JS and Tailwind' },
    ],
    story: [
      {
        heading: 'What it does',
        text: 'Images, SVGs, video and text sit on stacked tracks. Position, rotation, scale and opacity each have their own keyframes, with easing curves you can draw.',
      },
      {
        heading: 'The hard parts',
        text: 'Shapes can be drawn with a pen tool and morph from one keyframe to the next. The timeline zooms from single frames to hours.',
      },
      {
        heading: 'What comes out',
        text: 'A zip with HTML, a small player and your files. It works in any page, with Tailwind or without it.',
      },
    ],
    stack: ['Next.js', 'TypeScript', 'Zustand', 'Tailwind CSS', 'native-kit'],
    tint: [0.95, 0.48, 0.95],
  },
  {
    title: 'Vision',
    summary: 'Point a camera at something and ask about it. The model runs on your own machine.',
    facts: [
      { label: 'Type', value: 'Own project' },
      { label: 'Focus', value: 'Local AI, live camera' },
    ],
    story: [
      {
        heading: 'What it does',
        text: 'It describes what the camera sees and answers questions about it. Left on auto, it writes a new caption when the scene changes.',
      },
      {
        heading: 'Private by default',
        text: 'Pictures go to a vision model on the same server, so no outside service is involved.',
      },
      {
        heading: 'Made to be read',
        text: 'Captions stream in as they are written and mark hazards, reminders and warnings in colour. Those marks are worked out in the browser, with no second model.',
      },
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Ollama', 'Llama 3.2 Vision'],
    tint: [0.45, 1.0, 0.62],
  },
  {
    title: 'Flex EQ',
    summary: 'An Android app that tunes one small speaker to sound as good as it can.',
    facts: [
      { label: 'Type', value: 'Own project' },
      { label: 'Platform', value: 'Android' },
    ],
    story: [
      {
        heading: 'Why',
        text: 'I wanted more from my Bose SoundLink Flex than a general equalizer gives. This one starts by itself when that speaker connects.',
      },
      {
        heading: 'The sound',
        text: 'Seventeen profiles and a 10-band editor. Bass gets fuller at low volume and eases off when it is loud, and a limiter keeps boosts from crackling.',
      },
      {
        heading: 'The details',
        text: 'Comparing with the original happens at equal loudness, so louder never passes for better. The artwork moves with the sound.',
      },
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Android audio effects'],
    tint: [1.0, 0.8, 0.42],
  },
  {
    title: 'UAE ICP Dashboard',
    summary: 'One dashboard where more than 50 banks, telecoms and partners are monitored side by side.',
    facts: [
      { label: 'Company', value: 'Emirates Face Recognition' },
      { label: 'Role', value: 'Application Developer' },
    ],
    story: [
      {
        heading: 'The problem',
        text: 'Banks, telecoms and other partners all needed monitoring for UAE ICP. Running a separate dashboard for each would have meant more than 50 copies to look after.',
      },
      {
        heading: 'What I built',
        text: 'A single multi-tenant dashboard on the RHServ platform. Every partner is reached through one port, and the app works out which tenant it is serving.',
      },
      {
        heading: 'How it went',
        text: 'It was built in a very short time and covers all of those partners from one application.',
      },
    ],
    stack: ['Next.js', 'React', 'TypeScript'],
    tint: [0.35, 0.72, 1.0],
  },
  {
    title: 'Tenant Platform',
    summary: 'Bring a new organisation on board, configure it and decide who can do what, all in one place.',
    facts: [
      { label: 'Type', value: 'Enterprise platform' },
      { label: 'Focus', value: 'Configuration and access' },
    ],
    story: [
      {
        heading: 'What it does',
        text: 'It takes a tenant from first setup to daily use: onboarding, configuration and access are handled in the same product.',
      },
      {
        heading: 'How it works',
        text: 'Configuration runs through set workflows, and access follows from each person’s role.',
      },
    ],
    stack: ['Next.js', 'TypeScript', 'Node.js'],
    tint: [0.66, 0.56, 1.0],
  },
  {
    title: 'Telecom Monitoring',
    summary: 'Telecom transactions as they happen, with sales and revenue trends beside them.',
    facts: [
      { label: 'Type', value: 'Dashboard' },
      { label: 'Focus', value: 'Live transactions' },
    ],
    story: [
      {
        heading: 'What it does',
        text: 'It shows live transaction volumes, sales and revenue trends, and the operational KPIs behind them.',
      },
      {
        heading: 'What mattered',
        text: 'It is a screen people keep open, so the key figures can be read at a glance.',
      },
    ],
    stack: ['React', 'TypeScript'],
    tint: [0.35, 0.95, 0.88],
  },
  {
    title: 'AI Visual Assistant',
    summary: 'Accident assessment that starts from what the camera sees and ends in a report.',
    facts: [
      { label: 'Type', value: 'AI and computer vision' },
      { label: 'Focus', value: 'Accident assessment' },
    ],
    story: [
      {
        heading: 'What it does',
        text: 'It automates accident assessment, pairing computer vision with visual reports that people can read and act on.',
      },
      {
        heading: 'What I built',
        text: 'The chatbot interfaces, and the dashboard that follows assessments in real time.',
      },
    ],
    stack: ['React', 'JavaScript', 'Bootstrap'],
    tint: [1.0, 0.5, 0.62],
  },
  {
    title: 'Retyn',
    summary: 'A customer relationship platform used by thousands of people at once, built by the team I led.',
    facts: [
      { label: 'Company', value: 'Epixel Solutions' },
      { label: 'Role', value: 'Development Team Lead' },
      { label: 'When', value: '2022 to 2024' },
    ],
    story: [
      {
        heading: 'The product',
        text: 'Retyn manages customer relationships across a three-level hierarchy, with access that differs at each level.',
      },
      {
        heading: 'What I led',
        text: 'A frontend team of more than five engineers. I owned the architecture: state, routing and the shared component system. I also ran code reviews and mentored developers on TypeScript and testing.',
      },
      {
        heading: 'What changed',
        text: 'Automated linting, tests and build checks in Jenkins cut regression cycles by about 40%. We rebuilt the critical dashboard modules in Next.js, so they became usable sooner.',
      },
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Redux Toolkit', 'Material UI'],
    tint: [1.0, 0.68, 0.4],
  },
]
