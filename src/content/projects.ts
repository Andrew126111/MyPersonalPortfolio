/**
 * Projects shown in the drifting-sky gallery (components/site/projects.tsx).
 *
 * To add one: put its photos in /public/projects (landscape, about 1600px wide) and add an entry.
 *   - The first photo is the cover. The sky has 12 spots (SPOTS in project-sky.tsx); point one
 *     or more of them at the new project so it shows up among the stars.
 *   - `links` is optional: a button appears for each one you fill in.
 */
export type Photo = { src: string; alt: string };

export type Project = {
  id: string;
  name: string;
  date: string;
  /** one short line, shown in the list under the sky */
  short: string;
  tagline: string;
  points: string[];
  stack: string[];
  /** the project's own light: tints the sky and its photo's glow */
  color: string;
  photos: Photo[];
  links?: { demo?: { href: string; label: string }; github?: string };
};

const photo = (file: string, alt: string): Photo => ({ src: `/projects/${file}.webp`, alt });

export const PROJECTS: Project[] = [
  {
    id: "snow-globe",
    name: "Infinite Snow Globe",
    date: "Dec 2026",
    short: "A snow globe you can fly into.",
    tagline:
      "Pick up a snow globe, shake it, then smash through the glass and land in the tiny street you were just holding.",
    points: [
      "One continuous shot from world to world, with no cuts, fades or loading screens.",
      "Five worlds to walk through, including Times Square at midnight, a drowned city and University Avenue at Queen's.",
      "The glass bends light like real water, and the snow swirls depending on how hard you shook it.",
    ],
    stack: ["Three.js", "WebGPU", "TypeScript", "Vite"],
    color: "#d08a45",
    photos: [
      photo("snow-globe-hero", "A glass snow globe on a dark desk at night, with a snowy city street inside it"),
      photo("snow-globe-newyork", "A crowd in a snowy square between tall lit signs on New Year's Eve"),
      photo("snow-globe-whale", "A whale passing overhead between drowned buildings"),
      photo("snow-globe-dive", "Glass shards flying toward the camera above a snowy street"),
      photo("snow-globe-kingston", "Fireworks over a snowy avenue full of people in Kingston"),
    ],
  },
  {
    id: "house",
    name: "Don't Wake the House",
    date: "Dec 2026",
    short: "A cozy horror stealth game set at Christmas.",
    tagline:
      "It's 2 am on Christmas morning and you want one look at the presents. Creep downstairs without waking anyone.",
    points: [
      "A first-person stealth game that runs in the browser, with three endings and six secrets.",
      "Sound travels through the house: carpet is quieter than tile, and closing a door behind you helps.",
      "Every model, texture and sound is made in code, so there are no asset files to download.",
    ],
    stack: ["Three.js", "TypeScript", "Vite"],
    color: "#4f74e0",
    photos: [
      photo("house-tree", "A dark living room lit by a Christmas tree and a fireplace"),
      photo("house-biscuit", "Biscuit the dog lying in a hallway, growling"),
      photo("house-peel", "Hands slowly peeling the tape off a present under the tree"),
      photo("house-doorway", "A shadowy figure standing in a doorway at night"),
    ],
    links: {
      demo: { href: "https://andrew126111.github.io/dont-wake-the-house/", label: "Play it" },
      github: "https://github.com/Andrew126111/dont-wake-the-house",
    },
  },
  {
    id: "tough-crowd",
    name: "Tough Crowd",
    date: "Dec 2026",
    short: "Practice a talk for people who fall asleep.",
    tagline: "Practice a presentation in front of 60 people who fall asleep if you're boring.",
    points: [
      "It listens to your voice. Mumble, freeze or go flat, and the crowd pulls out their phones.",
      "Afterwards you get a report card with a grade, your filler words and the moment you lost them.",
      "Speech recognition runs in the browser, so your voice never leaves your computer.",
    ],
    stack: ["JavaScript", "Three.js", "Whisper", "Gemma 3"],
    color: "#d8485a",
    photos: [
      photo("crowd-awake", "A theater full of smiling cartoon students, all listening"),
      photo("crowd-asleep", "The same crowd asleep or on their phones, one saying they can't hear"),
      photo("crowd-pick", "The start screen, with tickets for picking which crowd to face"),
    ],
    links: {
      demo: { href: "https://andrew126111.github.io/tough-crowd/", label: "Try it" },
      github: "https://github.com/Andrew126111/tough-crowd",
    },
  },
  {
    id: "doable",
    name: "Doable",
    date: "Dec 2026",
    short: "A calm to-do app that helps plan your day.",
    tagline: "A to-do app that keeps you organized with fast capture, a simple daily plan and a focus timer.",
    points: [
      "Type tasks in plain language, like \"finish assignment today 2pm\", and it sorts out the details.",
      "Puts your day in a sensible order, then shows how you actually work over time.",
      "Installs on your phone and syncs between devices.",
    ],
    stack: ["React", "TypeScript", "Supabase", "Dexie"],
    color: "#8f7bf0",
    photos: [
      photo("doable-today", "Doable's Today page under a night sky, with a short list of tasks"),
      photo("doable-focus", "A 25 minute focus timer"),
      photo("doable-upcoming", "The week ahead, with tasks listed for today"),
    ],
    links: {
      demo: { href: "https://doable-weld.vercel.app", label: "Open it" },
      github: "https://github.com/Andrew126111/todo-app",
    },
  },
  {
    id: "facade",
    name: "Façade",
    date: "Feb 2026",
    short: "AI influencers that run themselves.",
    tagline:
      "An autonomous AI influencer platform: create a persona, and it plans, generates, and posts its own content.",
    points: [
      "Create AI personas, schedule content, and auto-publish Reels and Stories through the Instagram Graph API.",
      "FastAPI + SQLite backend managing persona state, posting cadence, scheduling, and third-party API calls.",
      "Multimodal media pipeline: Veo 3 for reels, Gemini 2.5 Pro for persona imagery, GPT-4o for scripts and captions, assembled with MoviePy and PIL.",
    ],
    stack: ["Next.js", "React", "Tailwind", "FastAPI", "SQLite", "Instagram Graph API", "Veo 3", "Gemini", "GPT-4o", "MoviePy"],
    color: "#b96fd0",
    photos: [photo("facade-home", "Façade's home page, with AI personas shown as a carousel of portraits")],
  },
  {
    id: "heuristx",
    name: "HeuristX",
    date: "Jan 2026",
    short: "Catches bad trades before you make them.",
    tagline:
      "A Chrome extension that watches your trading behaviour in real time and steps in before impulsive decisions.",
    points: [
      "Manifest V3 extension with a service-worker background and content scripts injected into trading platforms.",
      "Real-time behavioural monitoring with in-page HTML/CSS overlays, coordinated through message passing.",
      "Gemini API analyses trading inputs and generates context-aware interventions; session state lives in Chrome storage.",
    ],
    stack: ["JavaScript", "Manifest V3", "Gemini API", "Chrome Storage", "HTML", "CSS"],
    color: "#5ee0ff",
    photos: [photo("heuristx-report", "A HeuristX report on sample trades, flagging loss aversion")],
    links: { github: "https://github.com/Rayburncodes/heuristX" },
  },
];
