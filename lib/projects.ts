// Project data for the clothesline (and the village Workshop panel). Edit text, links and colours here;
// the component reads everything from this list.

export type ShotKind = "parking" | "aleris" | "blog" | "kube";

export type Project = {
  n: string; // number shown on the card
  date: string;
  title: string;
  impact: string; // one sentence: what it does for people
  stack: string[];
  href: string;
  bg: string; // card colour
  ink: string; // text colour on that card
  shot: ShotKind; // which mock screenshot to show (swap for a real image later)
  cta: string; // link label
  wet?: boolean; // shows the "still drying" sticker
  // big clothesline card
  titleA: string; // first part of the title (plain)
  titleB: string; // second part (in the card's tint colour)
  join?: boolean; // write the two parts as one word (KubeShield)
  category: string; // small label top-right, e.g. "Full-stack · 2026"
  tint: string; // colour of the second title part
  dot: string; // glowing dot next to the number
  lightShot?: boolean; // the product shot is light, so use a softer scrim
};

export const PROJECTS: Project[] = [
  {
    n: "01",
    date: "Apr 2026",
    title: "Smart Parking",
    impact:
      "Find and book a nearby spot from a live map. Lot owners see occupancy and revenue as it happens.",
    stack: ["Next.js", "PostgreSQL", "Prisma", "Clerk", "Leaflet"],
    href: "https://github.com/devnucleus950/parking_next",
    bg: "#c8f169",
    ink: "#13230b",
    shot: "parking",
    titleA: "Smart",
    titleB: "Parking",
    category: "Full-stack · 2026",
    tint: "#e9f5c9",
    dot: "#c8f169",
    cta: "view code",
  },
  {
    n: "02",
    date: "Feb 2026",
    title: "Aleris",
    impact:
      "Predicts heart and kidney risk with Random Forest, then explains the result in words a patient can read.",
    stack: ["Flask", "Scikit-learn", "Pandas", "Gemini", "Next.js"],
    href: "https://github.com/devnucleus950/aleris",
    bg: "#ff8a65",
    ink: "#2a0d05",
    shot: "aleris",
    titleA: "",
    titleB: "Aleris",
    category: "ML + web · 2026",
    tint: "#ffe1d4",
    dot: "#ff8a65",
    lightShot: true,
    cta: "view code",
  },
  {
    n: "03",
    date: "Jun 2025",
    title: "Medium Blog",
    impact:
      "A blogging platform where the React app and the Hono API share one set of validated types.",
    stack: ["React", "Hono", "Prisma", "Zod", "JWT"],
    href: "https://github.com/devnucleus950/Medium_Blog",
    bg: "#9cbcff",
    ink: "#0b1a3a",
    shot: "blog",
    titleA: "Medium",
    titleB: "Blog",
    category: "Full-stack · 2025",
    tint: "#dce6ff",
    dot: "#9cbcff",
    lightShot: true,
    cta: "view code",
  },
  {
    n: "04",
    date: "in progress",
    title: "KubeShield",
    impact:
      "Runtime security for Kubernetes, built in the open. The event pipeline is done; detection is next.",
    stack: ["Kubernetes", "Docker", "Redis"],
    href: "https://github.com/devnucleus950/kubeshield",
    bg: "#ffd23f",
    ink: "#2b2100",
    shot: "kube",
    titleA: "Kube",
    titleB: "Shield",
    join: true,
    category: "Infra · in progress",
    tint: "#ffe9a3",
    dot: "#ffd23f",
    cta: "follow along",
    wet: true,
  },
];

export const MORE_LINK = "https://github.com/devnucleus950";
