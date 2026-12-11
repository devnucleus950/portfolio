// Everything the visitor reads, in one place. Both modes (the village and the
// normal scrolling page) read from here, so you only edit text once.

import { PROJECTS, MORE_LINK } from "@/lib/projects";

export { PROJECTS, MORE_LINK };

// TODO: replace with your real address before going live.
export const EMAIL = "your-email@example.com";
export const GITHUB = "https://github.com/devnucleus950";
// Fill these in: leave one empty ("") and its button is hidden.
export const LINKEDIN = "";
export const CV_URL = ""; // e.g. "/cv.pdf" after putting the file in /public

export const ABOUT = {
  name: "Aditya Narayan Mohankudo",
  line: "Full-stack developer and B.Tech CSE student.",
  school: "Centurion University of Technology & Management, Parlakhemundi, Odisha · 2023–2027",
  paragraphs: [
    "I build web apps end to end: the interface, the API and the database behind it.",
    "Lately I have been digging deeper into backend engineering and infrastructure: Docker, Kubernetes, AI agents and systems programming.",
  ],
};

export type SkillGroup = { label: string; items: string[] };

export const SKILL_GROUPS: SkillGroup[] = [
  { label: "Languages", items: ["JavaScript", "TypeScript", "Python", "C / C++"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
  { label: "Backend", items: ["Node.js", "Express", "Flask", "Hono"] },
  { label: "Data", items: ["PostgreSQL", "MongoDB", "Prisma"] },
  { label: "ML", items: ["Scikit-learn", "Pandas", "NumPy", "Gemini API"] },
  { label: "Tools", items: ["Git", "Docker", "Postman", "WebSockets", "Clerk", "JWT", "Turborepo"] },
  { label: "Exploring", items: ["Kubernetes", "AI agents", "MCP", "Systems programming"] },
];
