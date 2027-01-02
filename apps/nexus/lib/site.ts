/* Everything you are likely to change lives in this file.
   The figure in the About scene is chosen in the studio, at /studio. */

/* Where the apps run. Under `npm run dev` these point at this machine. For the live site, set
   the two variables; an app without an address simply gets no "Open app" button. */
const local = process.env.NODE_ENV === 'development'
const workspace = process.env.NEXT_PUBLIC_WORKSPACE_URL || (local ? 'http://localhost:3002' : '')
const animator = process.env.NEXT_PUBLIC_ANIMATOR_URL || (local ? 'http://localhost:3001' : '')

export type Project = {
  title: string
  /** One line, shown beside the screen. */
  summary: string
  /** Short facts, shown beside the screen. */
  facts: { label: string; value: string }[]
  /** The case study. Add an entry to make it longer. */
  story: { heading: string; text: string }[]
  stack: string[]
  /** Optional address of the running app. */
  launch?: string
  /** Optional link to the live project. */
  href?: string
  /** Glow and border colour of the project's screen, as [r, g, b] from 0 to 1. */
  tint: [number, number, number]
  /** Optional screenshot in /public, e.g. '/work/courier.jpg' (about 1600 x 960).
      Without one, the screen is plain glass with the title on it. */
  image?: string
}

export const site = {
  /** Lies under water in the opening scene. Short words look best. */
  wordmark: 'NEX.US',
  name: 'NEX.US',
  title: 'NEX.US: motion and interface tools for web and phone',
  description:
    'NEX.US apps and packages: an SVG animation editor, a dot motion particle creator with presets, and a UI kit for Next.js and React Native.',
  url: 'https://www.umar.website',

  /** Optional photo in /public, e.g. '/portrait.jpg', used when no model is chosen in the studio.
      Use a face lit against a dark background. */
  portrait: '' as string,

  hero: { byline: 'by Umar Suhail', button: 'Dive in', hint: 'or scroll to see what is below' },

  about: {
    heading: 'Make it move. Ship it to web and phone.',
    body: 'NEX.US is a set of tools that work together: draw an animation, fill it with motion made of dots, and build the screens around it. This page is real-time 3D, drawn without a 3D library.',
    facts: [
      { label: 'Apps and packages', value: 'Three' },
      { label: 'Made for', value: 'Web and phone' },
      { label: 'Made by', value: 'Umar Suhail, Abu Dhabi' },
    ],
    skills: [
      'SVG animation',
      'Dot and particle motion',
      'Ready-made presets',
      'Next.js components',
      'React Native components',
    ],
  },

  /** One screen each, in this order. With an empty list the Apps section and its menu entry
      disappear. */
  projects: [
    {
      title: 'Animator',
      summary: 'Animate SVGs on a timeline in your browser, then take the code with you.',
      facts: [
        { label: 'Type', value: 'SVG animation app' },
        { label: 'Exports', value: 'HTML, JS and Tailwind' },
      ],
      story: [
        {
          heading: 'Set the scene',
          text: 'Drop in SVGs, images, video and text. Each one gets its own track, with keyframes for position, rotation, scale and opacity.',
        },
        {
          heading: 'Shape the motion',
          text: 'Draw shapes with a pen tool and morph them from one keyframe to the next. Pick an easing or draw your own curve, and add transitions between clips.',
        },
        {
          heading: 'Take it anywhere',
          text: 'Export a zip with the markup, a small player and your files. It works in any page, with Tailwind or without it.',
        },
      ],
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      launch: animator,
      tint: [0.95, 0.48, 0.95],
    },
    {
      title: 'Dotmotion',
      summary: 'Build motion out of dots and particles. Start from a preset or from nothing.',
      facts: [
        { label: 'Type', value: 'Particle presets and creator' },
        { label: 'Presets', value: '36 particle effects' },
      ],
      story: [
        {
          heading: 'Start from a preset',
          text: 'Confetti, sparkles, fire, snow, stars, petals, and words or logos that assemble from particles.',
        },
        {
          heading: 'Or make your own',
          text: 'Stack layers of particles, dot-matrix text, rings, grids, equalizer bars and shapes, and tune each one.',
        },
        {
          heading: 'Use it where you build',
          text: 'Export as animated SVG, React, React Native, Lottie, HTML, GIF or video.',
        },
      ],
      stack: ['Next.js', 'TypeScript'],
      launch: workspace && `${workspace}/apps/dotmotion`,
      tint: [1.0, 0.8, 0.42],
    },
    {
      title: 'native-kit',
      summary: 'Modern components for Next.js and React Native that share one design language.',
      facts: [
        { label: 'Type', value: 'UI kit' },
        { label: 'For', value: 'Next.js and Expo' },
      ],
      story: [
        {
          heading: 'One look, two screens',
          text: 'The same themes and component names on the web and on the phone, so an app feels like itself on both.',
        },
        {
          heading: 'What is in it',
          text: 'More than 40 web components, a core set for Expo, 16 themes, three materials and ready-made screens to start from.',
        },
        {
          heading: 'Yours to change',
          text: 'The code is copied into your project. No dependency decides how your app looks.',
        },
      ],
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'React Native'],
      href: 'https://github.com/umarsuhail/macos-app-workspace/tree/develop/apps/native-kit',
      launch: workspace && `${workspace}/apps/native-kit`,
      tint: [0.45, 0.62, 1.0],
    },
  ] as Project[],

  contact: {
    heading: 'Building something that should move?',
    body: 'Tell me what you are making, and which of these you would use first.',
    email: 'umarsuhail112@gmail.com',
    links: [{ label: 'LinkedIn', href: 'https://linkedin.com/in/umar-suhail' }],
  },
}
