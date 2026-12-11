// The village's maths and settings, with no React in it.
//
// Isometric = looking at a flat grid from the corner. A grid square (gx, gy)
// lands on screen like this:
//
//        x = (gx - gy) * TW / 2        (moving +gx goes right and down,
//        y = (gx + gy) * TH / 2         moving +gy goes left and down)
//
// TW:TH is 2:1, the classic pixel-art ratio. We then shift y so the middle of
// the map sits at (0, 0), which is where the camera looks by default.

export const N = 12; // the map is N x N squares
export const TW = 128; // width of one diamond square, px
export const TH = 64; // height of one diamond square, px

export type Theme = "day" | "night";
export type BuildingId = "about" | "projects" | "skills" | "contact";

export const toScreen = (gx: number, gy: number) => ({
  x: ((gx - gy) * TW) / 2,
  y: ((gx + gy) * TH) / 2 - (N * TH) / 2,
});

export type BuildingSpec = {
  id: BuildingId;
  name: string; // the game-style name shown above it
  role: string; // which portfolio section it stands for
  gx: number; // back corner, in grid squares
  gy: number;
  w: number; // footprint in squares (along +gx)
  d: number; // footprint in squares (along +gy)
  h: number; // height in px
  color: string; // base colour, used until real sprites arrive
};

// Placeholder blocks. When real sprites arrive, only the drawing in
// Building.tsx changes; positions and names stay here.
export const BUILDINGS: BuildingSpec[] = [
  { id: "about", name: "Town Hall", role: "About", gx: 5, gy: 5, w: 2, d: 2, h: 120, color: "#e9b44c" },
  { id: "projects", name: "Workshop", role: "Projects", gx: 8, gy: 3, w: 2, d: 2, h: 84, color: "#e4572e" },
  { id: "skills", name: "Library", role: "Skills", gx: 2, gy: 6, w: 2, d: 2, h: 96, color: "#5b7fd6" },
  { id: "contact", name: "Post Office", role: "Contact", gx: 6, gy: 9, w: 2, d: 1, h: 64, color: "#4aa37a" },
];

export const TREES: { gx: number; gy: number }[] = [
  { gx: 1, gy: 1 },
  { gx: 10.5, gy: 1 },
  { gx: 1, gy: 10 },
  { gx: 10, gy: 10.5 },
  { gx: 3, gy: 9.5 },
  { gx: 10.5, gy: 7 },
  { gx: 1.5, gy: 4.5 },
  { gx: 11, gy: 5 },
];

// Which grid squares are paved road (so the buildings feel connected).
export const isRoad = (i: number, j: number) =>
  (i === 4 && j >= 2 && j <= 10) ||
  (j === 7 && i >= 4 && i <= 9) ||
  (j === 8 && i >= 6 && i <= 7) ||
  (i === 7 && j >= 3 && j <= 6);

export type Palette = {
  groundA: string;
  groundB: string;
  road: string;
  side: string;
  tree: string;
  trunk: string;
  window: string;
  glow: string;
};

export const THEMES: Record<Theme, Palette> = {
  day: {
    groundA: "#8fcf6a",
    groundB: "#84c45f",
    road: "#dccfae",
    side: "#5d8f45",
    tree: "#3f8f3a",
    trunk: "#7a5230",
    window: "#cfe5f3",
    glow: "none",
  },
  night: {
    groundA: "#2f5a44",
    groundB: "#2a5240",
    road: "#5f6076",
    side: "#1d3a2f",
    tree: "#1f4d3a",
    trunk: "#3a2a22",
    window: "#ffd66b",
    glow: "drop-shadow(0 0 5px #ffcf5a)",
  },
};

// Darken a colour at night so the same blocks read as "in the dark".
export const tint = (color: string, theme: Theme, amount = 100) =>
  theme === "night"
    ? `color-mix(in srgb, ${color} 52%, #0a1030)`
    : `color-mix(in srgb, ${color} ${amount}%, #000)`;
