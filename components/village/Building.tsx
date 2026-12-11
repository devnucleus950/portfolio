"use client";

// One building. Right now it is a placeholder block drawn from three faces
// (top, left, right) with windows and a flag. When real sprites arrive, the
// drawing inside <g> below is the only thing that gets replaced by an <image>.
//
// How the block is drawn (all coordinates relative to the building's back corner):
//
//            top
//           /   \
//      left       right      each face is a 4-point polygon;
//           \   /            windows are placed inside a face by
//            front           blending between its corners (see `at`)

import { useState } from "react";
import { TH, TW, THEMES, tint, toScreen, type BuildingSpec, type Theme } from "./geometry";

type Pt = [number, number];
const poly = (a: Pt[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

// A point on a face: start at corner A, go u of the way to B (along the bottom
// edge) and v of the way up to D (along the left edge).
const at = (A: Pt, B: Pt, D: Pt, u: number, v: number): Pt => [
  A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v,
  A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v,
];

function windows(A: Pt, B: Pt, D: Pt, cols: number, rows: number): string[] {
  const out: string[] = [];
  const cell = 0.6 / rows;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const u0 = (c + 0.28) / cols, u1 = (c + 0.72) / cols;
      const v0 = 0.3 + r * cell + cell * 0.2, v1 = v0 + cell * 0.6;
      out.push(poly([at(A, B, D, u0, v0), at(A, B, D, u1, v0), at(A, B, D, u1, v1), at(A, B, D, u0, v1)]));
    }
  }
  return out;
}

export default function Building({
  spec,
  theme,
  selected,
  onSelect,
  wasDrag,
}: {
  spec: BuildingSpec;
  theme: Theme;
  selected: boolean;
  onSelect: (id: BuildingSpec["id"]) => void;
  wasDrag: () => boolean; // true if the pointer was dragged, so this "click" was really a pan
}) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const active = hover || focus || selected;

  const { w, d, h } = spec;
  const hw = TW / 2, hh = TH / 2;
  const pal = THEMES[theme];

  const back: Pt = [0, 0];
  const right: Pt = [w * hw, w * hh];
  const front: Pt = [(w - d) * hw, (w + d) * hh];
  const left: Pt = [-d * hw, d * hh];
  const up = (p: Pt): Pt => [p[0], p[1] - h];

  const rows = Math.max(1, Math.round(h / 44));
  // the left face runs along the footprint's width (w squares), the right face along its depth (d)
  const leftWin = windows(left, front, up(left), w, rows);
  const rightWin = windows(front, right, up(front), d, rows);
  const door = poly([at(left, front, up(left), 0.38, 0), at(left, front, up(left), 0.62, 0), at(left, front, up(left), 0.62, 0.26), at(left, front, up(left), 0.38, 0.26)]);

  const cx = ((w - d) * hw) / 2; // middle of the roof
  const cy = ((w + d) * hh) / 2 - h;
  const pos = toScreen(spec.gx, spec.gy);
  const fade = { transition: "fill 0.7s" };

  const choose = () => onSelect(spec.id);

  return (
    <div className="absolute left-0 top-0" style={{ transform: `translate(${pos.x}px, ${pos.y}px)`, zIndex: Math.round((spec.gx + w + spec.gy + d) * 10) }}>
      {/* not aria-hidden: the focusable button below must stay visible to screen readers */}
      <svg className="absolute left-0 top-0 overflow-visible" width="1" height="1">
        <polygon
          aria-hidden
          points={poly([back, right, front, left].map((p) => [p[0] + 18, p[1] + 10] as Pt))}
          fill="rgba(0,0,0,0.22)"
        />
        <g
          role="button"
          tabIndex={0}
          aria-label={`${spec.name}: open ${spec.role}`}
          className="cursor-pointer outline-none"
          style={{ transform: active ? "translateY(-10px)" : "none", transition: "transform 0.3s cubic-bezier(0.16,1,0.3,1)" }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onClick={() => !wasDrag() && choose()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              choose();
            }
          }}
        >
          <polygon points={poly([left, front, up(front), up(left)])} style={{ fill: tint(spec.color, theme, 72), ...fade }} />
          <polygon points={poly([front, right, up(right), up(front)])} style={{ fill: tint(spec.color, theme, 88), ...fade }} />
          <polygon
            points={poly([up(back), up(right), up(front), up(left)])}
            style={{ fill: tint(spec.color, theme, 100), ...fade }}
            stroke={active ? "#fff" : "rgba(255,255,255,0.35)"}
            strokeWidth={active ? 2.5 : 1}
          />
          <g style={{ filter: pal.glow }}>
            {[...leftWin, ...rightWin].map((p, i) => (
              <polygon key={i} points={p} style={{ fill: pal.window, ...fade }} />
            ))}
          </g>
          <polygon points={door} fill="rgba(20,12,6,0.55)" />
          {/* flag */}
          <line x1={cx} y1={cy} x2={cx} y2={cy - 34} stroke="#3a2a1c" strokeWidth="2.5" />
          <polygon points={`${cx},${cy - 34} ${cx + 20},${cy - 27} ${cx},${cy - 20}`} fill="#fff4d6" stroke="#3a2a1c" strokeWidth="1" />
        </g>
      </svg>

      {/* name tag, shown on hover / focus / when open */}
      <div
        aria-hidden
        className="pointer-events-none absolute whitespace-nowrap rounded-[4px] bg-[#1c1712] px-2.5 py-1.5 font-mono text-[11px] leading-none text-white transition-[opacity,transform] duration-300"
        style={{
          left: cx,
          top: cy - 78,
          transform: `translate(-50%, ${active ? "-10px" : "-2px"})`,
          opacity: active ? 1 : 0,
        }}
      >
        {spec.name} <span className="text-white/50">· {spec.role}</span>
      </div>
    </div>
  );
}
