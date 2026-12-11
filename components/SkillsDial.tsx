"use client";

/**
 * Skills on a rotary dial.
 *
 * How it works:
 * 1. The <section> is tall and its "stage" is sticky (pinned), like the clothesline.
 * 2. Half a ring sits on the left edge (on phones: top edge). It is split into one
 *    segment per skill group. Scroll position through the section decides which
 *    group is selected; the ring turns so that segment sits at the arrow.
 * 3. Scrolling is normal (smooth, via Lenis): a small scroll turns the ring a little,
 *    a big fling spins it past several groups. The ring "sticks" near each group as
 *    you pass (see `sticky`), then turns on to the next.
 * 4. When scrolling stops between two groups, the page eases onto the nearest one,
 *    so the dial never rests halfway.
 * 5. On the right, the selected group's skills appear as neon signs: unlit tubes by
 *    day, glowing at night (CSS in globals.css). They flicker on whenever the group
 *    changes.
 */

import { useEffect, useRef, useState } from "react";
import { SKILLS } from "@/lib/skills";
import { scrollToY } from "@/lib/lenis";

const N = SKILLS.length;
const STEP = 34; // degrees per segment
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pad = (n: number) => String(n).padStart(2, "0");
// "stickiness": the ring lingers near each group as you scroll past, then turns to the next
const sticky = (f: number) => (f < 0.15 ? 0 : f > 0.85 ? 1 : ((t) => t * t * (3 - 2 * t))((f - 0.15) / 0.7));

type Geo = { R: number; phone: boolean };

// point on a circle of radius r around the dial's centre (R, R), angle in degrees
// rounded so the server and the browser print identical numbers (raw cos/sin can differ in the last digits and cause a hydration mismatch)
const q = (v: number) => Math.round(v * 100) / 100;
const P = (R: number, a: number, r: number) => [q(R + Math.cos((a * Math.PI) / 180) * r), q(R + Math.sin((a * Math.PI) / 180) * r)];
function sector(R: number, a0: number, a1: number, r0: number, r1: number) {
  const [x0, y0] = P(R, a0, r1), [x1, y1] = P(R, a1, r1), [x2, y2] = P(R, a1, r0), [x3, y3] = P(R, a0, r0);
  return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
}

export default function SkillsDial() {
  const section = useRef<HTMLElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const geoRef = useRef<Geo>({ R: 300, phone: false });
  const [geo, setGeo] = useState<Geo>({ R: 300, phone: false });
  const [active, setActive] = useState(0);

  // section helpers (read live, layout can change)
  const span = () => section.current!.offsetHeight - window.innerHeight;
  const progress = () => clamp((window.scrollY - section.current!.offsetTop) / span(), 0, 1);
  const posOf = (i: number) => section.current!.offsetTop + span() * (i / (N - 1));

  useEffect(() => {
    const sec = section.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // On phones the URL bar sliding in/out fires resize with a small height change;
    // re-laying out then makes the dial and section height jump, so ignore those.
    let lastW = 0, lastH = 0;
    const layout = () => {
      if (lastW && window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 160) return;
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      const phone = window.innerWidth <= 760;
      const R = phone
        ? Math.min(window.innerWidth * 0.62, window.innerHeight * 0.3)
        : Math.min(window.innerHeight * 0.46, window.innerWidth * 0.34, 440);
      geoRef.current = { R, phone };
      setGeo({ R, phone });
      sec.style.height = `${window.innerHeight + (N - 1) * window.innerHeight * 0.6}px`;
    };

    const pinned = () => {
      const r = sec.getBoundingClientRect();
      return r.top <= 1 && r.bottom >= window.innerHeight - 1;
    };

    // --- when scrolling stops, ease onto the nearest group ---
    let settle = 0;
    const onScroll = () => {
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (!pinned()) return;
        const x = progress() * (N - 1), i = Math.round(x);
        if (Math.abs(x - i) > 0.01) scrollToY(posOf(i), !reduced);
      }, 160);
    };

    // --- turn the ring every frame ---
    let cur = 0, raf = 0, shown = 0;
    const frame = () => {
      const { R, phone } = geoRef.current;
      const base = phone ? 90 : 0; // selected segment: 3 o'clock on desktop, 6 o'clock on phones
      const x = progress() * (N - 1);
      const target = Math.floor(x) + sticky(x - Math.floor(x));
      cur += (target - cur) * (reduced ? 1 : 0.12);
      const rot = base - cur * STEP;
      if (rotor.current) rotor.current.style.transform = `rotate(${rot}deg)`;
      names.current.forEach((n, i) => {
        // desktop: names point outward like spokes; phones: they follow the rim
        if (n) n.style.transform = `rotate(${i * STEP}deg) translateX(${phone ? R * 0.72 : R * 0.565}px) rotate(${phone ? -90 : 0}deg)`;
      });
      const idx = clamp(Math.round(cur), 0, N - 1);
      if (idx !== shown) {
        shown = idx;
        setActive(idx);
      }
      raf = requestAnimationFrame(frame);
    };

    layout();
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { R, phone } = geo;
  const base = phone ? 90 : 0;
  const G = SKILLS[active];
  const fs = clamp(R * 0.052, 13, 21);

  return (
    <section ref={section} id="skills" aria-label="Skills" className="relative">
      <div
        className="sticky top-0 h-svh overflow-hidden"
        style={{ ["--R" as string]: `${R}px`, ["--glow" as string]: G.glow }}
      >
        {/* night backdrop: dark wall with a haze in the selected group's colour */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[900ms] dark:opacity-100"
          style={{
            background:
              "radial-gradient(50% 60% at 72% 55%, color-mix(in srgb, var(--glow) 16%, transparent), transparent 70%), linear-gradient(#0b0d14, #10121c)",
          }}
        >
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background:
                "repeating-linear-gradient(0deg, transparent 0 37px, rgba(255,255,255,.025) 37px 38px), repeating-linear-gradient(90deg, transparent 0 79px, rgba(255,255,255,.02) 79px 80px)",
            }}
          />
        </div>

        {/* ---- the dial ---- */}
        <div
          className="absolute left-[calc(var(--R)*-1)] top-[calc(50%-var(--R))] h-[calc(var(--R)*2)] w-[calc(var(--R)*2)] max-[760px]:left-[calc(50%-var(--R))] max-[760px]:top-[calc(var(--R)*-1+70px)]"
        >
          <div
            aria-hidden
            className="absolute inset-0 rounded-full shadow-[0_30px_60px_-25px_rgba(60,40,10,0.45)] transition-shadow duration-700 dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)]"
          />

          <div ref={rotor} className="absolute inset-0 will-change-transform">
            <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${R * 2} ${R * 2}`}>
              <circle className="dial-ring" cx={R} cy={R} r={R} />
              {Array.from({ length: 120 }, (_, k) => {
                const [a, b] = P(R, k * 3, R * (k % 5 ? 0.975 : 0.955));
                const [c, d] = P(R, k * 3, R * 0.993);
                return <line key={k} className="dial-tick" x1={a} y1={b} x2={c} y2={d} strokeWidth={k % 5 ? 0.8 : 1.4} />;
              })}
              {SKILLS.map((g, i) => (
                <path
                  key={g.name}
                  className={`dial-seg${i === active ? " on" : ""}`}
                  style={{ ["--glow" as string]: g.glow, ["--tint" as string]: g.tint }}
                  d={sector(R, i * STEP - STEP / 2 + 1.2, i * STEP + STEP / 2 - 1.2, R * 0.5, R * 0.94)}
                />
              ))}
            </svg>

            {SKILLS.map((g, i) => (
              <button
                key={g.name}
                ref={(el) => {
                  names.current[i] = el;
                }}
                type="button"
                aria-label={`Show ${g.name}`}
                aria-pressed={i === active}
                onClick={() => scrollToY(posOf(i), true)}
                className="group absolute left-1/2 top-1/2 size-0 cursor-pointer"
              >
                <span
                  className={`dial-name absolute top-0 whitespace-nowrap font-sans font-semibold leading-none tracking-[-0.01em] group-focus-visible:rounded-[3px] group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-current${i === active ? " on" : ""}`}
                  style={{
                    ["--glow" as string]: g.glow,
                    ["--deep" as string]: g.deep,
                    fontSize: fs,
                    transform: phone ? "translate(-50%,-50%)" : "translateY(-50%)",
                  }}
                >
                  <small className="mr-2 align-[0.15em] font-mono font-medium opacity-55" style={{ fontSize: fs * 0.6 }}>
                    {pad(i + 1)}
                  </small>
                  {g.name}
                </span>
              </button>
            ))}
          </div>

          {/* silver finger stop and the arrow that marks the selected segment */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 z-[3] -mt-[calc(var(--R)*0.03)] h-[calc(var(--R)*0.06)] w-[calc(var(--R)*0.16)] origin-left rounded-full bg-[linear-gradient(180deg,#f4f6f8,#a7adb5_55%,#d9dde2)] shadow-[0_3px_5px_rgba(0,0,0,0.3)]"
            style={{ transform: `rotate(${base + STEP * 0.5}deg) translateX(${R * 0.83}px)` }}
          />
          <div aria-hidden className="absolute left-1/2 top-1/2 z-[3] size-0" style={{ transform: `rotate(${base}deg)` }}>
            <i
              className="absolute -top-[7px] border-y-[7px] border-r-[11px] border-y-transparent border-r-[#c24a1f] transition-[border-color,filter] duration-700 dark:border-r-[var(--glow)] dark:drop-shadow-[0_0_6px_var(--glow)]"
              style={{ left: R * 1.02 }}
            />
          </div>

          {/* centre hub */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 -ml-[calc(var(--R)*0.47)] -mt-[calc(var(--R)*0.47)] size-[calc(var(--R)*0.94)] rounded-full bg-[radial-gradient(circle_at_60%_35%,#fbf7ee,#ebe2d0_70%)] shadow-[inset_0_0_0_calc(var(--R)*0.012)_#d6cab2,0_6px_14px_rgba(60,40,10,0.22)] transition-[background,box-shadow] duration-700 dark:bg-[radial-gradient(circle_at_60%_35%,#262832,#15161c_70%)] dark:shadow-[inset_0_0_0_calc(var(--R)*0.012)_#2c2f3a,0_6px_20px_rgba(0,0,0,0.6)]"
          >
            <div className="absolute left-[58%] top-1/2 -translate-y-1/2 max-[760px]:inset-x-0 max-[760px]:bottom-[12%] max-[760px]:top-auto max-[760px]:translate-y-0 max-[760px]:text-center">
              <small className="block font-mono text-[11px] text-[#6f6a62] dark:text-[#9a96a6]">skills</small>
              <strong className="block whitespace-nowrap font-serif font-normal leading-none" style={{ fontSize: R * 0.13 }}>
                {pad(active + 1)} / {pad(N)}
              </strong>
            </div>
          </div>
        </div>

        {/* ---- the neon signs ---- */}
        <div className="absolute left-[calc(var(--R)+7vw)] right-[6vw] top-1/2 max-w-[640px] -translate-y-1/2 max-[760px]:inset-x-[6vw] max-[760px]:bottom-[8vh] max-[760px]:top-auto max-[760px]:translate-y-0">
          <h2 className="m-0 flex items-center gap-3.5 text-[clamp(26px,2.6vw,38px)] font-bold uppercase leading-none tracking-[-0.04em] max-[760px]:text-2xl">
            <i
              aria-hidden
              className="size-[11px] flex-none rounded-full bg-[#bdb7aa] transition-[background-color,box-shadow] duration-500 dark:bg-[var(--glow)] dark:shadow-[0_0_10px_2px_var(--glow)]"
            />
            Skills
            <span className="self-end pb-[3px] pl-1 font-mono text-[13px] font-medium normal-case tracking-normal text-[#6f6a62] dark:text-[#9a96a6]">
              {pad(active + 1)} / {pad(N)}
            </span>
          </h2>
          <p className="mb-[22px] mt-[18px] font-serif text-[clamp(40px,4.6vw,68px)] italic leading-[0.95] tracking-[-0.01em] text-[#c24a1f] transition-colors duration-700 max-[760px]:mb-3 max-[760px]:mt-2.5 max-[760px]:text-[34px] dark:text-[#ff9a6b]">
            {G.name}
          </p>
          {/* key = group, so the list remounts and the signs flicker on again */}
          <ul key={G.name} aria-live="polite" className="m-0 flex list-none flex-col gap-[clamp(6px,1.2vh,14px)] p-0">
            {G.skills.map((s, k) => (
              <li
                key={s}
                className="neon-sign font-neon text-[clamp(30px,4vw,58px)] leading-[1.05] tracking-[0.01em] max-[760px]:text-[clamp(26px,8vw,36px)]"
                style={{ ["--k" as string]: k, ["--glow" as string]: G.glow, ["--deep" as string]: G.deep }}
              >
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-[26px] font-mono text-xs text-[#6f6a62] dark:text-[#9a96a6]">
            <span className="dark:hidden">tip: switch to dark mode to light the signs ☾</span>
            <span className="hidden text-[#ffd23f] dark:inline">signs on ✦</span>
          </div>
        </div>

        <div aria-hidden className="absolute bottom-[5vh] right-[6vw] font-mono text-xs text-[#6f6a62] max-[760px]:hidden dark:text-[#9a96a6]">
          scroll to turn ↓
        </div>
      </div>
    </section>
  );
}
