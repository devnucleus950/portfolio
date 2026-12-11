// The grass slab the village stands on: N x N diamond squares in two greens,
// some of them paved as road, with a thick edge so it looks like a block of land.

import { memo } from "react";
import { N, THEMES, isRoad, toScreen, type Theme } from "./geometry";

const SLAB = 26; // thickness of the land, px
const fade = { transition: "fill 0.7s" };

const P = (gx: number, gy: number): [number, number] => {
  const p = toScreen(gx, gy);
  return [p.x, p.y];
};
const pts = (a: [number, number][]) => a.map((p) => p.join(",")).join(" ");

function Ground({ theme }: { theme: Theme }) {
  const pal = THEMES[theme];
  const tiles = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const fill = isRoad(i, j) ? pal.road : (i + j) % 2 ? pal.groundA : pal.groundB;
      tiles.push(
        <polygon
          key={`${i}-${j}`}
          points={pts([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)])}
          style={{ fill, ...fade }}
          stroke="rgba(0,0,0,0.05)"
        />,
      );
    }
  }
  const left = P(0, N), front = P(N, N), right = P(N, 0);
  const down = ([x, y]: [number, number]): [number, number] => [x, y + SLAB];

  return (
    <svg aria-hidden className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1">
      <polygon points={pts([left, front, down(front), down(left)])} style={{ fill: pal.side, ...fade }} />
      <polygon
        points={pts([front, right, down(right), down(front)])}
        style={{ fill: pal.side, filter: "brightness(0.82)", ...fade }}
      />
      {tiles}
    </svg>
  );
}

export default memo(Ground);
