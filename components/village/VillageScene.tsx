"use client";

/**
 * The village.
 *
 * Mental model: a big "world" div sits at the centre of the screen. We never
 * move the buildings. We move the whole world (like a camera panning), by
 * changing its transform. Three numbers describe the camera: x, y, scale.
 *
 * What happens when you:
 *  - drag      -> pointer moves update cam.x/cam.y, release adds a bit of glide
 *  - scroll    -> the wheel / trackpad pans the same way
 *  - click one -> the camera eases onto that building (GSAP tweens cam), a
 *                 panel opens; Esc or × tweens the camera back
 *
 * A click that was really the end of a drag is ignored (see `dragged`).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Building from "./Building";
import BuildingPanel from "./BuildingPanel";
import Ground from "./Ground";
import { BUILDINGS, N, TH, TREES, TW, THEMES, toScreen, type BuildingId, type Theme } from "./geometry";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Tree({ gx, gy, theme }: { gx: number; gy: number; theme: Theme }) {
  const p = toScreen(gx, gy);
  const pal = THEMES[theme];
  const fade = { transition: "fill 0.7s" };
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width="1"
      height="1"
      style={{ transform: `translate(${p.x}px, ${p.y}px)`, zIndex: Math.round((gx + gy) * 10) }}
    >
      <ellipse cx="6" cy="4" rx="16" ry="7" fill="rgba(0,0,0,0.2)" />
      <rect x="-3" y="-14" width="7" height="16" style={{ fill: pal.trunk, ...fade }} />
      <ellipse cx="0" cy="-34" rx="19" ry="26" style={{ fill: pal.tree, ...fade }} />
      <ellipse cx="-5" cy="-40" rx="9" ry="13" fill="rgba(255,255,255,0.14)" />
    </svg>
  );
}

export default function VillageScene({ theme }: { theme: Theme }) {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, s: 1 });
  const base = useRef(1); // the "normal" zoom for this screen size
  const home = useRef({ x: 0, y: 0, s: 1 }); // where the camera was before it zoomed to a building
  const dragged = useRef(false);
  const reduced = useRef(false);
  const selectedRef = useRef<BuildingId | null>(null);
  const [selected, setSelected] = useState<BuildingId | null>(null);

  const apply = useCallback(() => {
    const c = cam.current;
    if (world.current) world.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.s})`;
  }, []);

  // keep the camera from wandering off the map
  const limit = (x: number, y: number, s: number) => ({
    x: clamp(x, -N * (TW / 2) * 0.5 * s, N * (TW / 2) * 0.5 * s),
    y: clamp(y, -N * (TH / 2) * 0.6 * s, N * (TH / 2) * 0.6 * s),
  });

  const select = useCallback(
    (id: BuildingId) => {
      if (!selectedRef.current) home.current = { ...cam.current };
      selectedRef.current = id;
      setSelected(id);
      const b = BUILDINGS.find((x) => x.id === id)!;
      const c = toScreen(b.gx + b.w / 2, b.gy + b.d / 2); // middle of the base
      const s = base.current * 1.25;
      const narrow = window.innerWidth < 768;
      // land the building left of centre (desktop) or above centre (phone), leaving room for the panel
      const x = -c.x * s - (narrow ? 0 : window.innerWidth * 0.17);
      const y = -(c.y - b.h / 2) * s - (narrow ? window.innerHeight * 0.16 : 0);
      gsap.killTweensOf(cam.current);
      gsap.to(cam.current, { x, y, s, duration: reduced.current ? 0 : 1.1, ease: "expo.inOut", onUpdate: apply });
    },
    [apply],
  );

  const close = useCallback(() => {
    if (!selectedRef.current) return;
    selectedRef.current = null;
    setSelected(null);
    gsap.killTweensOf(cam.current);
    gsap.to(cam.current, { ...home.current, duration: reduced.current ? 0 : 1, ease: "expo.inOut", onUpdate: apply });
  }, [apply]);

  useEffect(() => {
    const st = stage.current!;
    const c = cam.current;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fit = () => {
      const vw = window.innerWidth;
      base.current = vw < 640 ? 0.62 : vw < 1100 ? 0.8 : 1;
      if (!selectedRef.current) c.s = base.current;
      apply();
    };
    c.x = 0;
    c.y = 24;
    fit();
    window.addEventListener("resize", fit);

    // --- drag to pan, with a little glide on release ---
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      gsap.killTweensOf(c);
      dragged.current = false;
      const sx = e.clientX, sy = e.clientY, ox = c.x, oy = c.y;
      let lx = sx, ly = sy, lt = performance.now(), vx = 0, vy = 0;

      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!dragged.current && Math.hypot(dx, dy) > 6) {
          dragged.current = true;
          st.style.cursor = "grabbing";
        }
        if (!dragged.current) return;
        const now = performance.now();
        const dt = Math.max(1, now - lt);
        vx = ((ev.clientX - lx) / dt) * 1000;
        vy = ((ev.clientY - ly) / dt) * 1000;
        lx = ev.clientX;
        ly = ev.clientY;
        lt = now;
        const p = limit(ox + dx, oy + dy, c.s);
        c.x = p.x;
        c.y = p.y;
        apply();
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        st.style.cursor = "";
        if (dragged.current && !reduced.current) {
          const p = limit(c.x + vx * 0.25, c.y + vy * 0.25, c.s);
          gsap.to(c, { x: p.x, y: p.y, duration: 0.9, ease: "power3.out", onUpdate: apply });
        }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };

    // --- wheel / trackpad pans too ---
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      gsap.killTweensOf(c);
      const p = limit(c.x - e.deltaX, c.y - e.deltaY, c.s);
      c.x = p.x;
      c.y = p.y;
      apply();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    st.addEventListener("pointerdown", onDown);
    st.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      gsap.killTweensOf(c);
      st.removeEventListener("pointerdown", onDown);
      st.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
    };
  }, [apply, close]);

  const wasDrag = useCallback(() => dragged.current, []);
  const night = theme === "night";

  return (
    <div
      ref={stage}
      className="fixed inset-0 cursor-grab touch-none select-none overflow-hidden"
      style={{ background: "linear-gradient(#a9d8f2, #e8f4df)" }}
    >
      {/* the night sky fades in over the day sky */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ opacity: night ? 1 : 0, background: "linear-gradient(#0a1030, #1b2a52)" }}
      />

      {/* the world: this is the thing the camera moves */}
      <div ref={world} className="absolute left-1/2 top-1/2 h-0 w-0 will-change-transform">
        <Ground theme={theme} />
        {TREES.map((t, i) => (
          <Tree key={i} gx={t.gx} gy={t.gy} theme={theme} />
        ))}
        {BUILDINGS.map((b) => (
          <Building key={b.id} spec={b} theme={theme} selected={selected === b.id} onSelect={select} wasDrag={wasDrag} />
        ))}
      </div>

      {/* darker edges at night */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ opacity: night ? 1 : 0, background: "radial-gradient(ellipse at 50% 45%, transparent 38%, rgba(3,6,20,0.6))" }}
      />

      {/* heading, top-left (the page-mode navbar lives there in the other mode) */}
      <div
        className="pointer-events-none absolute left-4 top-4 z-20 max-w-[22ch] transition-opacity duration-300 lg:left-5 lg:top-6"
        style={{ opacity: selected ? 0 : 1 }}
      >
        <div className={`text-[17px] font-extrabold leading-none tracking-[-0.05em] ${night ? "text-white" : "text-[#1c1712]"}`}>
          ADITYA
        </div>
        <div className={`mt-2 font-mono text-[11px] leading-[1.4] ${night ? "text-white/60" : "text-[#1c1712]/60"}`}>
          drag to look around · click a building
        </div>
      </div>

      {/* quick-jump list: the same four places, for keyboards and small screens */}
      <nav
        aria-label="Places in the village"
        className="absolute bottom-4 left-4 z-20 flex flex-wrap gap-1.5 max-md:max-w-[60%] lg:left-5"
        style={{ opacity: selected ? 0 : 1, pointerEvents: selected ? "none" : "auto", transition: "opacity 0.3s" }}
      >
        {BUILDINGS.map((b) => (
          <button
            key={b.id}
            onClick={() => select(b.id)}
            className="rounded-[4px] bg-[rgba(28,23,18,0.88)] px-2.5 py-1.5 font-mono text-[11px] text-white transition-colors hover:bg-[#1c1712] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            {b.role}
          </button>
        ))}
      </nav>

      {selected && <BuildingPanel key={selected} id={selected} onClose={close} />}
    </div>
  );
}
