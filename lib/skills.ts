// The skills shown on the rotary dial, one group per segment.
// (The village reads its own list from lib/content.ts.)

export type SkillGroup = {
  name: string;
  skills: string[];
  glow: string; // night: neon / backlight colour (same family as the clothesline bulbs)
  deep: string; // day: readable "unlit tube" colour
  tint: string; // day: fill of the selected segment
};

export const SKILLS: SkillGroup[] = [
  { name: "Languages", skills: ["JavaScript", "TypeScript", "Python", "C / C++"], glow: "#ff4d4d", deep: "#c23a2e", tint: "#ffd9d2" },
  { name: "Frontend", skills: ["React", "Next.js", "Tailwind CSS"], glow: "#ffd23f", deep: "#a07400", tint: "#fff0b8" },
  { name: "Backend", skills: ["Node.js", "Express", "Flask", "Hono"], glow: "#3ddc84", deep: "#17834a", tint: "#d2f5df" },
  { name: "Data", skills: ["PostgreSQL", "MongoDB", "Prisma"], glow: "#4da3ff", deep: "#2a66c9", tint: "#d6e6ff" },
  { name: "ML", skills: ["Scikit-learn", "Pandas", "NumPy", "Gemini API"], glow: "#ff6bc1", deep: "#b8337f", tint: "#ffd9ec" },
  { name: "Tools", skills: ["Git", "Docker", "Postman", "WebSockets", "Clerk · JWT"], glow: "#ff9a3d", deep: "#c2620a", tint: "#ffe2c4" },
  { name: "Exploring", skills: ["Kubernetes", "AI agents", "MCP", "Systems programming"], glow: "#a98bff", deep: "#6a4ccf", tint: "#e6defc" },
];
