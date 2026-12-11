"use client";

/**
 * Projects on a clothesline: big landscape prints hanging from clips on a wire.
 *
 * How it works:
 * 1. The <section> is made tall; inside it a full-screen "stage" is sticky (pinned).
 * 2. Scroll progress through the section (0 → 1) slides the "track" (intro, bulbs,
 *    cards) to the left.
 * 3. The wire is a parabola across the screen. Every frame each card and bulb looks up
 *    the wire's height at its on-screen x and hangs there.
 * 4. Each card is a pendulum on its clip: scroll speed pushes it, a spring pulls it
 *    back. The wire dips a little when you scroll fast. Hover leans the card away
 *    from the cursor.
 * 5. The wire and cards are centred vertically: the gap above the wire equals the gap
 *    below the cards.
 * 6. Day / night comes from <html data-theme>; the card styles live in globals.css
 *    under "projects clothesline" (.pl-*).
 */

import { useEffect, useRef } from "react";
import { PROJECTS, type Project } from "@/lib/projects";
import ProjectShot from "@/components/ProjectShots";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const BULB_GAP = 52;
const BULB_COUNT = 140; // enough for the longest track; extras are hidden in layout()
const BULBS = Array.from({ length: BULB_COUNT }, (_, i) => ({
  drop: i % 2 ? 18 : 7, // one hangs high, the next low
  t: `${(2.6 + ((i * 37) % 23) / 10).toFixed(1)}s`,
  d: `-${((i * 53) % 31) / 10}s`,
}));
const pad = (n: number) => String(n).padStart(2, "0");

function Clip() {
  return (
    <svg viewBox="0 0 30 34" aria-hidden className="absolute left-1/2 top-[-9px] z-[6] -ml-5 h-[46px] w-10 drop-shadow-[0_3px_2px_rgba(0,0,0,0.28)]">
      <path d="M9 21 L12 3 Q15 -1 18 3 L21 21" fill="none" stroke="#b9bec4" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 21 L12 3 Q15 -1 18 3 L21 21" fill="none" stroke="#f3f5f7" strokeWidth=".5" transform="translate(-.4,-.3)" />
      <path d="M3 20 h24 l-2.2 13 h-19.6z" fill="#161616" />
      <path d="M4.2 21.2 h21.6" stroke="#3b3b3b" strokeWidth="1" />
    </svg>
  );
}

function Card({ p, setRef }: { p: Project; setRef: (el: HTMLAnchorElement | null) => void }) {
  const name = p.titleA ? `${p.titleA}${p.join ? "" : " "}${p.titleB}` : p.titleB;
  return (
    <a
      ref={setRef}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      className="pl-card"
      style={{ ["--tint" as string]: p.tint, ["--dot" as string]: p.dot }}
    >
      <ProjectShot kind={p.shot} />
      <div className={`pl-scrim${p.lightShot ? " light" : ""}`} />
      <div className="pl-warm" />
      <div className="pl-line" />
      <div className="pl-head">
        <span className="n">
          <i />
          {p.n} &nbsp;·&nbsp; {name}
        </span>
        <span>{p.category}</span>
      </div>
      {p.wet && <span className="pl-wet">still drying</span>}
      <div className="pl-foot">
        <div>
          <h3>
            {p.titleA && (p.join ? p.titleA : `${p.titleA} `)}
            <em>{p.titleB}</em>
          </h3>
          <p>{p.impact}</p>
        </div>
        <div className="pl-side">
          <div className="pl-chips">
            {p.stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <span className="pl-go">
            View project <i>→</i>
          </span>
        </div>
      </div>
    </a>
  );
}

type Tilt = { rx: number; ry: number; tx: number; ty: number; on: boolean };

export default function ProjectsLine() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const wire = useRef<SVGPathElement>(null);
  const bar = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const hangs = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const bulbs = useRef<(HTMLSpanElement | null)[]>([]);
  const tilt = useRef<Tilt[]>(PROJECTS.map(() => ({ rx: 0, ry: 0, tx: 0, ty: 0, on: false })));

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sec = section.current!, st = stage.current!, tr = track.current!, intr = intro.current!;
    let W = 0, H = 0, top = 0, sag0 = 0, cw = 0, ch = 0, gap = 0, travel = 0;
    let slots: number[] = [];

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const small = W < 760;
      sag0 = H * (small ? 0.04 : 0.05);
      cw = small ? W * 0.84 : Math.min(1100, W * 0.72);
      ch = Math.min(small ? H * 0.6 : H * 0.64, cw * (small ? 1.3 : 0.62));
      // centre the whole thing: space above the wire = space below the cards
      // (the wire dips by sag0 in the middle, and each card hangs 8px below its clip point)
      top = Math.max(small ? 90 : 80, (H - sag0 - 8 - ch) / 2);
      gap = small ? 36 : W * 0.07;
      st.style.setProperty("--cw", `${cw}px`);
      st.style.setProperty("--ch", `${ch}px`);
      const x0 = small ? W * 0.08 : W * 0.07;
      intr.style.left = `${x0}px`;
      const cardTop = top + sag0 + 8;
      intr.style.top = `${Math.max(cardTop, cardTop + (ch - intr.offsetHeight) / 2)}px`;
      let x = x0 + intr.offsetWidth + gap * 1.1;
      slots = hangs.current.map(() => {
        const s = x;
        x += cw + gap;
        return s;
      });
      travel = Math.max(0, x - gap + W * 0.07 - W);
      sec.style.height = `${travel + H}px`;
      bulbs.current.forEach((b, i) => {
        if (b) b.style.display = i * BULB_GAP < travel + W + 60 ? "" : "none";
      });
    };

    let sag = 0, sagV = 0;
    const wireY = (x: number) => {
      const t = clamp((x + 60) / (W + 120), 0, 1);
      return top + 4 * (sag0 + sag) * t * (1 - t);
    };
    const swing = PROJECTS.map((_, i) => ({ a: 0, v: 0, phase: i * 1.7 }));
    let lastY = window.scrollY, vel = 0, t0 = performance.now(), raf = 0, shown = -1;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      const r = sec.getBoundingClientRect();
      const p = travel ? clamp(-r.top / travel, 0, 1) : 0;
      const tx = -p * travel;
      tr.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`;

      const y = window.scrollY;
      vel += ((y - lastY) / Math.max(dt, 0.001) - vel) * 0.2;
      lastY = y;
      const push = reduced ? 0 : clamp(vel / 900, -1.2, 1.2);
      sagV += ((Math.abs(push) * H * 0.02 - sag) * 60 - sagV * 9) * dt;
      sag += sagV * dt;
      wire.current!.setAttribute("d", `M-60 ${top} Q${W / 2} ${top + 2 * (sag0 + sag)} ${W + 60} ${top}`);

      const time = now / 1000;
      hangs.current.forEach((h, i) => {
        if (!h) return;
        const s = swing[i], t = tilt.current[i];
        s.v += ((-push * 4 - s.a) * 30 - s.v * 4.5) * dt;
        s.a += s.v * dt;
        if (t.on) s.v *= 0.9;
        const idle = reduced ? 0 : Math.sin(time * 1.05 + s.phase) * 0.35;
        h.style.transform = `translate3d(${slots[i]}px,${(wireY(slots[i] + cw / 2 + tx) - 12).toFixed(1)}px,0) rotate(${(s.a + idle).toFixed(3)}deg)`;
        t.rx += (t.tx - t.rx) * 0.1;
        t.ry += (t.ty - t.ry) * 0.1;
        const c = cards.current[i];
        if (c) c.style.transform = `rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg)`;
      });
      bulbs.current.forEach((b, i) => {
        if (!b) return;
        const bx = i * BULB_GAP + 14;
        const sway = reduced ? 0 : Math.sin(time * 1.4 + i * 0.9) * 2.5 - push * 6;
        b.style.transform = `translate3d(${bx}px,${(wireY(bx + tx) - 0.5).toFixed(1)}px,0) rotate(${sway.toFixed(2)}deg)`;
      });

      // counter: whichever card is closest to the middle of the screen
      let best = 0, bd = Infinity;
      slots.forEach((sx, i) => {
        const d = Math.abs(sx + cw / 2 + tx - W / 2);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best !== shown && count.current) {
        shown = best;
        count.current.textContent = `${pad(best + 1)} / ${pad(PROJECTS.length)}`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      raf = requestAnimationFrame(frame);
    };

    layout();
    window.addEventListener("resize", layout);
    document.fonts?.ready.then(layout);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, []);

  const onMove = (i: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const c = cards.current[i];
    if (!c) return;
    const r = c.getBoundingClientRect();
    const t = tilt.current[i];
    t.on = true;
    t.ty = (clamp((e.clientX - r.left) / r.width, 0, 1) - 0.5) * 8;
    t.tx = -clamp((e.clientY - r.top) / r.height, 0, 1) * 5;
  };
  const onLeave = (i: number) => () => {
    const t = tilt.current[i];
    t.on = false;
    t.tx = t.ty = 0;
  };

  return (
    <section ref={section} id="work" aria-label="Selected work" className="relative">
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden text-[#1c1a17] transition-colors duration-700 dark:text-[#efe7da]">
        {/* night: a soft warm glow from the bulbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 dark:opacity-100"
          style={{ background: "radial-gradient(70vmax 45vmax at 50% 0%, rgba(255,190,110,.12), transparent 62%)" }}
        />

        <svg aria-hidden className="pointer-events-none absolute inset-0 z-[1] h-full w-full">
          <path ref={wire} fill="none" strokeWidth="1.4" className="stroke-[#26221d] transition-[stroke] duration-700 dark:stroke-[#6f655a]" />
        </svg>

        <div ref={track} className="absolute left-0 top-0 z-[2] h-full will-change-transform">
          <div ref={intro} className="absolute w-[min(560px,82vw)]">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6f6a62] dark:text-[#8c8377]">
              Selected work · 2025–2026
            </div>
            <h2 className="mt-5 font-display text-[clamp(60px,7.6vw,124px)] font-bold leading-[0.88] tracking-[-0.06em]">
              Things I&rsquo;ve <span className="text-[#c24a1f] transition-colors duration-700 dark:text-[#ffb35c]">hung out</span> to dry.
            </h2>
            <p className="mt-6 max-w-[30ch] text-[clamp(16px,1.3vw,19px)] leading-[1.45] opacity-70">
              Four projects, each shipped and left in the sun a while. One is still a little damp.
            </p>
            <div className="mt-[26px] font-mono text-[11.5px] text-[#6f6a62] dark:text-[#8c8377]">
              scroll →<span className="dark:hidden"> · the lights come on at night ☾</span>
              <span className="hidden text-[#ffd23f] dark:inline"> · lights on ✦</span>
            </div>
          </div>

          {/* bulbs, behind the cards */}
          {BULBS.map((b, i) => (
            <span
              key={i}
              ref={(el) => {
                bulbs.current[i] = el;
              }}
              aria-hidden
              className="pl-bulb"
              style={{ ["--t" as string]: b.t, ["--d" as string]: b.d }}
            >
              <span className="w" style={{ height: b.drop }} />
              <span className="h" style={{ top: b.drop - 16 }} />
              <span className="c" style={{ top: b.drop }} />
              <span className="g" style={{ top: b.drop + 4 }} />
            </span>
          ))}

          {PROJECTS.map((p, i) => (
            <div
              key={p.n}
              ref={(el) => {
                hangs.current[i] = el;
              }}
              onPointerMove={onMove(i)}
              onPointerLeave={onLeave(i)}
              className="absolute left-0 top-0 z-[2] w-[var(--cw)] origin-top will-change-transform [perspective:1400px] hover:z-[5]"
            >
              <Clip />
              <Card
                p={p}
                setRef={(el) => {
                  cards.current[i] = el;
                }}
              />
            </div>
          ))}
        </div>

        {/* counter + progress */}
        <div aria-hidden className="absolute bottom-[calc(26px+52px-0.5em)] right-[158px] z-[3] flex items-center gap-4 max-[759px]:bottom-[calc(14px+44px-0.5em)] max-[759px]:right-[118px] font-mono text-xs text-[#6f6a62] dark:text-[#8c8377]">
          <span ref={count}>01 / {pad(PROJECTS.length)}</span>
          <span className="block h-[2px] w-[120px] overflow-hidden rounded-full bg-current/25">
            <i
              ref={bar}
              className="block h-full w-full origin-left rounded-full bg-[#1c1a17] dark:bg-[#efe7da]"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>
      </div>
    </section>
  );
}
