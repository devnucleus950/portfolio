"use client";

/**
 * The hero: a giant name in Space Grotesk under a bare bulb on a cord, with festoon
 * lights and paper bunting across the top.
 *
 * Day / night is the site-wide theme (<html data-theme>). Two things can flip it:
 * the navbar switch, or pulling this lamp's cord. We watch the attribute
 * (MutationObserver) and react when it changes to dark:
 *   - the bulb flickers on (CSS class `hero-flick` on <html>)
 *   - golden sparks burst out of the bulb
 *   - the festoon bulbs light one after another outward from the lamp
 * Nothing plays on first load, only on a change.
 *
 * One animation loop (requestAnimationFrame) drives everything that moves:
 *   - the lamp swings as a damped pendulum (tug the cord, or move the mouse fast near it)
 *   - each letter of the name lifts and leans toward a nearby cursor
 *   - at night every letter is lit by the bulb
 *     (CSS variables --gx/--gy, measured from that letter's own box)
 *   - scrolling down scatters the letters upward and fills the sentence word by word
 *   - the "available for hire" badge glides from beside the surname to the
 *     bottom-right corner, stays docked there while you read, then lands beside
 *     "Let's talk." in the contact section (#contact-badge-slot)
 *
 * Styles live in globals.css under "hero".
 */

import { useEffect, useRef, type CSSProperties } from "react";
import { scrollToY } from "@/lib/lenis";

const FESTOON_COLORS = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4da3ff", "#ff6bc1", "#ffcf8a"];
const FLAG_COLORS = ["#c8f169", "#ff8a65", "#9cbcff", "#ffd23f", "#f3c9c0", "#cfe4d6"];
const MAX_PULL = 56; // px the cord can stretch
const SMALL = 760; // below this width: phone layout

// *word* = highlighted in the accent colour
const ROLE = "I build *fast,* considered products — from the database schema to the last pixel, with a soft spot for *Kubernetes* and *ML.*";
const ROLE_WORDS = ROLE.split(" ").map((w) => ({ text: w.replace(/\*/g, ""), hl: w.startsWith("*") }));

// a small status line under the clock, depending on the hour in India
const doing = (h: number) =>
  h < 2 ? "probably debugging something"
  : h < 8 ? "probably asleep"
  : h < 10 ? "probably on coffee one"
  : h < 17 ? "probably in class"
  : h < 20 ? "probably building"
  : "probably shipping something";

const isDark = () => document.documentElement.dataset.theme === "dark";
function setTheme(t: "light" | "dark") {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
}

/** Splits a word into letters: .hn-ch (clips the rise-in) > span (rises) > b (moves + gets lit). */
function Letters({ text, start }: { text: string; start: number }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span key={i} className="hn-ch" aria-hidden>
          <span style={{ "--i": start + i } as CSSProperties}>
            <b>{c}</b>
          </span>
        </span>
      ))}
    </>
  );
}

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const lampSvg = useRef<SVGSVGElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const cord = useRef<HTMLDivElement>(null);
  const cordLine = useRef<HTMLSpanElement>(null);
  const bead = useRef<HTMLButtonElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const festoon = useRef<SVGSVGElement>(null);
  const sparks = useRef<HTMLDivElement>(null);
  const role = useRef<HTMLParagraphElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const badgeHome = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLAnchorElement>(null);
  const mag = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const h = hero.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const letters = [...h.querySelectorAll<HTMLElement>(".hn-ch b")].map((b, i) => ({
      b,
      box: b.parentElement!.parentElement!, // the .hn-ch box never moves, so we measure that
      x: 0, y: 0, w: 0, h: 0,
      lift: 0, rot: 0,
      speed: ((i * 73) % 11) / 10, // how fast it flies off when scrolling (0–1)
      dir: (i * 37) % 2 ? 1 : -1, // which way it leans
    }));
    const words = [...role.current!.querySelectorAll<HTMLElement>(".w")];

    let L = 0, CORD = 0, LAMPX = 0.84, BULB = 0;

    const setCord = (dy: number) => {
      cordLine.current!.style.height = `${CORD + dy}px`;
      bead.current!.style.top = `${CORD + dy - 6}px`;
      hint.current!.style.top = `${CORD + dy + 6}px`;
    };

    // ---- festoon: two swags of bulbs and flags, meeting at the lamp ----
    const drawFestoon = () => {
      const W = window.innerWidth, lx = W * LAMPX, small = W < SMALL;
      const swags: [number, number, number, number, number][] = [
        [-20, 44, lx - 30, 28, small ? 40 : 62],
        [lx + 30, 28, W + 20, 50, 30],
      ];
      let s = "", n = 0;
      for (const [x0, y0, x1, y1, sag] of swags) {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2;
        s += `<path class="hero-fwire" d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}"/>`;
        const count = Math.max(2, Math.floor(Math.abs(x1 - x0) / (small ? 46 : 58)));
        for (let k = 1; k < count; k++) {
          const t = k / count;
          const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
          const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
          if (k % 2) {
            const c = FESTOON_COLORS[n % FESTOON_COLORS.length];
            const dl = ((Math.abs(x - lx) / W) * 1.1).toFixed(2); // farther from the lamp = lights later
            const tw = (2.2 + ((n * 37) % 19) / 10).toFixed(1);
            s += `<g class="hero-fb" style="--c:${c};--dl:${dl}s;--tw:${tw}s"><circle class="halo" cx="${x}" cy="${y + 12}" r="13"/><rect class="cap" x="${x - 3}" y="${y}" width="6" height="5" rx="1"/><circle class="gl" cx="${x}" cy="${y + 12}" r="7"/></g>`;
            n++;
          } else {
            const f = FLAG_COLORS[(n + k) % FLAG_COLORS.length];
            const ft = (1.6 + ((k * 13) % 9) / 10).toFixed(1), fd = ((k * 7) % 11) / 10;
            s += `<path class="hero-flag" style="--ft:${ft}s;--fd:-${fd}s" d="M${x - 11} ${y} L${x + 11} ${y} L${x} ${y + 24} Z" fill="${f}"/>`;
          }
        }
      }
      festoon.current!.innerHTML = s;
    };

    // where every letter sits inside the hero, so the lights can be aimed at it
    const measure = () => {
      const hr = h.getBoundingClientRect();
      for (const l of letters) {
        const r = l.box.getBoundingClientRect();
        l.x = r.left - hr.left;
        l.y = r.top - hr.top;
        l.w = r.width;
        l.h = r.height;
      }
      const fs = parseFloat(getComputedStyle(name.current!.querySelector(".l1")!).fontSize);
      name.current!.style.setProperty("--r", `${Math.round(fs * 3.2)}px`);
    };

    // ---- the lamp: ceiling cord, socket, Edison bulb, bracket for the pull cord ----
    const layout = () => {
      const H = window.innerHeight, small = window.innerWidth < SMALL;
      LAMPX = small ? 0.72 : 0.84;
      h.style.setProperty("--lampx", `${LAMPX * 100}%`);
      L = Math.round(H * 0.17);
      CORD = small ? 64 : 88;
      const x = 60, by = L + 16;
      BULB = by + 54; // ceiling → centre of the bulb
      const svg = lampSvg.current!;
      svg.setAttribute("height", String(L + 120));
      svg.setAttribute("viewBox", `0 0 120 ${L + 120}`);
      svg.innerHTML = `
        <line class="hero-wire" x1="${x}" y1="0" x2="${x}" y2="${L}"/>
        <rect class="hero-socket" x="${x - 9}" y="${L}" width="18" height="18" rx="3"/>
        <rect class="hero-socket" x="${x - 7}" y="${L + 16}" width="14" height="8" rx="1.5" opacity=".85"/>
        <path class="hero-wire" fill="none" d="M${x + 9} ${L + 8} L${x + 40} ${L + 8} L${x + 40} ${L + 10}"/>
        <path class="hero-glass" d="M${x - 7} ${by + 8} C${x - 8} ${by + 20} ${x - 26} ${by + 30} ${x - 26} ${by + 54} C${x - 26} ${by + 74} ${x - 14} ${by + 86} ${x} ${by + 86} C${x + 14} ${by + 86} ${x + 26} ${by + 74} ${x + 26} ${by + 54} C${x + 26} ${by + 30} ${x + 8} ${by + 20} ${x + 7} ${by + 8} Z"/>
        <path class="hero-fil" d="M${x - 4} ${by + 10} L${x - 6} ${by + 44} M${x + 4} ${by + 10} L${x + 6} ${by + 44} M${x - 6} ${by + 44} C${x - 3} ${by + 38} ${x - 1} ${by + 50} ${x} ${by + 44} C${x + 1} ${by + 38} ${x + 3} ${by + 50} ${x + 6} ${by + 44}"/>
        <ellipse class="hero-shine" cx="${x - 13}" cy="${by + 44}" rx="3" ry="9" transform="rotate(14 ${x - 13} ${by + 44})"/>`;
      glow.current!.style.top = `${BULB - 90}px`;
      cord.current!.style.top = `${L + 9}px`;
      setCord(0);
      drawFestoon();
      measure();
    };

    // ---- pointer: hero-relative (mx/my) for the letters, viewport (cmx/cmy) for the badge ----
    let mx = -9999, my = -9999, cmx = -9999, cmy = -9999, lastX: number | null = null;
    let ang = 0, vel = 0;
    const nudge = (v: number) => {
      if (!reduced) vel += v;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hr = h.getBoundingClientRect();
      // a quick mouse movement near the lamp gives it a push
      if (lastX !== null && e.clientY - hr.top < hr.height * 0.55 && Math.abs(e.clientX - window.innerWidth * LAMPX) < 260)
        nudge((lastX - e.clientX) * 0.06);
      lastX = e.clientX;
      mx = e.clientX - hr.left;
      my = e.clientY - hr.top;
      cmx = e.clientX;
      cmy = e.clientY;
    };
    const onLeave = () => {
      mx = my = cmx = cmy = -9999;
      lastX = null;
    };

    // ---- badge state ----
    let spin = 0, spinV = 16, bx = 0, by = 0, overBadge = false;
    const bEl = badge.current!;
    const enter = () => (overBadge = true);
    const leave = () => (overBadge = false);
    const goContact = (e: MouseEvent) => {
      const c = document.getElementById("contact");
      if (!c) return;
      e.preventDefault();
      scrollToY(c.getBoundingClientRect().top + window.scrollY, !reduced);
    };
    bEl.addEventListener("pointerenter", enter);
    bEl.addEventListener("pointerleave", leave);
    bEl.addEventListener("click", goContact);
    const ready = window.setTimeout(() => bEl.classList.add("ready"), 900);
    const done = window.setTimeout(() => name.current?.classList.add("done"), 2400);

    // ---- the one animation loop ----
    let raf = 0;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const frame = () => {
      const dt = 1 / 60;
      const H = window.innerHeight, W = h.clientWidth, sy = window.scrollY, dark = isDark();

      // lamp swing + where the bulb is right now (hero coordinates)
      vel += (-ang * 9 - vel * 1.1) * dt;
      ang += vel * dt;
      lamp.current!.style.transform = `rotate(${ang.toFixed(3)}deg)`;
      const a = (ang * Math.PI) / 180;
      const lbx = W * LAMPX - Math.sin(a) * BULB, lby = Math.cos(a) * BULB;
      h.style.setProperty("--bx", `${lbx.toFixed(1)}px`);
      h.style.setProperty("--by", `${lby.toFixed(1)}px`);

      // letters: cursor lift + scroll scatter + lights
      const out = Math.min(1, Math.max(0, sy / H)); // 0 at the top, 1 after a full screen
      const e = reduced ? 0 : smooth(Math.max(0, out - 0.08) / 0.92);
      for (const l of letters) {
        const cx = l.x + l.w / 2, cy = l.y + l.h / 2;
        const k = reduced ? 0 : Math.max(0, 1 - Math.hypot(mx - cx, my - cy) / 260);
        l.lift += (-k * k * l.h * 0.09 - l.lift) * 0.14;
        l.rot += (k * Math.sign(mx - cx) * 5 * k - l.rot) * 0.14;
        const dy = l.lift - e * H * (0.25 + l.speed * 0.55);
        const dx = e * (l.dir * 40 + (cx - W / 2) * 0.12);
        const rr = l.rot + e * l.dir * (10 + l.speed * 18);
        l.b.style.transform = Math.abs(dy) > 0.05 || Math.abs(rr) > 0.02 ? `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rr.toFixed(2)}deg)` : "";
        l.b.style.opacity = e ? Math.max(0, 1 - e * 1.25).toFixed(3) : "";
        if (dark) {
          l.b.style.setProperty("--gx", `${(lbx - l.x).toFixed(1)}px`);
          l.b.style.setProperty("--gy", `${(lby - l.y).toFixed(1)}px`);
        }
      }

      // the sentence fills word by word over the first ~40% of a screen of scrolling
      const f = reduced ? 1 : Math.min(1, sy / (H * 0.4));
      words.forEach((w, i) => {
        const t = Math.min(1, Math.max(0, f * (words.length + 3) - i));
        w.style.setProperty("--o", (0.3 + 0.7 * t).toFixed(3));
      });

      // badge: beside the surname → bottom-right corner, along a slight arc
      const home = badgeHome.current!.getBoundingClientRect(), small = window.innerWidth < SMALL;
      const ds = small ? 88 : 104, pad = small ? 14 : 26;
      const dk = reduced ? (sy > H * 0.35 ? 1 : 0) : Math.min(1, Math.max(0, sy / (H * 0.65)));
      const kk = smooth(dk);
      const size0 = home.width + (ds - home.width) * kk;
      const hx = home.left + home.width / 2, hy = home.top + home.height / 2;
      const tx = window.innerWidth - pad - ds / 2, ty = H - pad - ds / 2;
      let px = hx + (tx - hx) * kk, py = hy + (ty - hy) * kk + Math.sin(kk * Math.PI) * 60;
      let size = size0;
      // …and finally it lands in the slot beside "Let's talk." in the contact section
      const slot = document.getElementById("contact-badge-slot");
      let land = 0;
      if (slot) {
        const s = slot.getBoundingClientRect();
        land = reduced ? (s.top < H * 0.7 ? 1 : 0) : smooth(Math.min(1, Math.max(0, (H - (s.top + s.height / 2)) / (H * 0.45))));
        if (land > 0) {
          size += (s.width - size) * land;
          px += (s.left + s.width / 2 - px) * land;
          py += (s.top + s.height / 2 - py) * land - Math.sin(land * Math.PI) * 50;
        }
      }
      bEl.style.setProperty("--s", `${size.toFixed(1)}px`);
      bEl.style.transform = `translate(${(px - size / 2).toFixed(1)}px,${(py - size / 2).toFixed(1)}px)`;
      bEl.classList.toggle("docked", kk > 0.98 && land < 0.02);
      spinV += ((overBadge ? 120 : 16 + Math.sin(kk * Math.PI) * 90 + Math.sin(land * Math.PI) * 140) - spinV) * 0.06;
      spin = (spin + spinV * dt) % 360;
      ring.current!.style.transform = `rotate(${spin.toFixed(2)}deg)`;
      const pull = reduced ? 0 : Math.max(0, 1 - Math.hypot(cmx - px, cmy - py) / (size * 1.4));
      bx += ((cmx - px) * 0.3 * pull - bx) * 0.15;
      by += ((cmy - py) * 0.3 * pull - by) * 0.15;
      mag.current!.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;

      raf = requestAnimationFrame(frame);
    };

    // ---- sparks when the light comes on ----
    const burst = () => {
      if (reduced) return;
      const g = glow.current!.getBoundingClientRect(), hr = h.getBoundingClientRect();
      const ox = g.left + g.width / 2 - hr.left, oy = g.top + g.height / 2 - hr.top;
      const parts = Array.from({ length: 28 }, () => {
        const an = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 280;
        const b = document.createElement("b");
        sparks.current!.appendChild(b);
        return { b, x: ox, y: oy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 120, life: 0, max: 0.9 + Math.random() * 0.6 };
      });
      let t0 = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.05, (now - t0) / 1000);
        t0 = now;
        let alive = 0;
        for (const p of parts) {
          if (p.life > p.max) continue;
          p.life += dt;
          if (p.life > p.max) {
            p.b.remove();
            continue;
          }
          alive++;
          p.vy += 520 * dt;
          p.vx *= 0.985;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.b.style.transform = `translate(${p.x}px,${p.y}px)`;
          p.b.style.opacity = String(1 - p.life / p.max);
        }
        if (alive) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    // ---- react to the theme changing (from the cord or the navbar switch) ----
    const syncLabels = () => {
      const dark = isDark();
      bead.current!.setAttribute("aria-pressed", String(dark));
      bead.current!.setAttribute("aria-label", dark ? "Pull the cord to turn the light off" : "Pull the cord to turn the light on");
      hint.current!.textContent = dark ? "pull to switch off ↓" : "pull ↓";
    };
    let wasDark = isDark();
    const obs = new MutationObserver(() => {
      const dark = isDark();
      syncLabels();
      if (dark && !wasDark && !reduced) {
        root.classList.remove("hero-flick");
        void root.offsetWidth; // restart the flicker animation
        root.classList.add("hero-flick");
        const r = h.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) setTimeout(burst, 120);
      }
      wasDark = dark;
    });
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    // ---- pulling the cord: drag the bead down and let go, or click / Enter ----
    const toggle = () => {
      nudge((Math.random() > 0.5 ? 1 : -1) * 26);
      setTheme(isDark() ? "light" : "dark");
    };
    const springBack = (from: number) => {
      if (reduced) return setCord(0);
      let y = from, v = 0;
      const step = () => {
        v += (-y * 220 - v * 14) / 60;
        y += v / 60;
        setCord(Math.max(-6, y));
        if (Math.abs(y) > 0.3 || Math.abs(v) > 0.3) requestAnimationFrame(step);
        else setCord(0);
      };
      requestAnimationFrame(step);
    };
    const b = bead.current!;
    let drag: { y: number } | null = null, moved = false;
    const down = (e: PointerEvent) => {
      drag = { y: e.clientY };
      moved = false;
      b.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dy = Math.max(0, Math.min(MAX_PULL, e.clientY - drag.y));
      if (dy > 3) moved = true;
      setCord(dy);
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      const dy = Math.max(0, e.clientY - drag.y);
      drag = null;
      springBack(Math.min(MAX_PULL, dy));
      if (!moved || dy > 22) toggle(); // a click, or a real tug
    };
    const cancel = () => {
      drag = null;
      springBack(0);
    };
    const key = (e: MouseEvent) => {
      if (e.detail === 0) {
        // keyboard (Enter / Space) fires a click with detail 0
        springBack(30);
        toggle();
      }
    };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", cancel);
    b.addEventListener("click", key);

    // ---- live time in India + status line ----
    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });
    const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false });
    const tick = () => {
      const now = new Date();
      if (time.current) time.current.textContent = `${fmt.format(now).toLowerCase()} IST`;
      if (status.current) status.current.textContent = doing(Number(hourFmt.format(now)) % 24);
    };
    tick();
    const clock = window.setInterval(tick, 20000);

    syncLabels();
    layout();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", layout);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(clock);
      clearTimeout(ready);
      clearTimeout(done);
      obs.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      b.removeEventListener("pointerdown", down);
      b.removeEventListener("pointermove", move);
      b.removeEventListener("pointerup", up);
      b.removeEventListener("pointercancel", cancel);
      b.removeEventListener("click", key);
      bEl.removeEventListener("pointerenter", enter);
      bEl.removeEventListener("pointerleave", leave);
      bEl.removeEventListener("click", goContact);
    };
  }, []);

  const mute = "text-[#6f6a62] dark:text-[#c9bdac]";
  const label = `font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] ${mute}`;

  return (
    <section
      ref={hero}
      id="about"
      aria-label="Intro"
      className="relative flex min-h-svh flex-col justify-end overflow-hidden px-[max(5vw,18px)] pb-[clamp(24px,4vh,44px)]"
    >
      <div aria-hidden className="hero-sun" />
      <div aria-hidden className="hero-pool" />
      <svg ref={festoon} aria-hidden className="hero-festoon" />
      <div ref={sparks} aria-hidden className="hero-sparks" />

      <div ref={lamp} className="hero-lamp">
        <svg ref={lampSvg} width="120" aria-hidden />
        <div ref={glow} aria-hidden className="hero-glow" />
        <div ref={cord} className="hero-cord">
          <span ref={cordLine} className="hero-cord-line" />
          <button ref={bead} type="button" className="hero-bead" aria-label="Pull the cord to turn the light on" aria-pressed="false" />
          <span ref={hint} aria-hidden className="hero-pull font-mono">
            pull ↓
          </span>
        </div>
      </div>

      <div className="relative z-[2]">
        <p className={`hero-hi hero-in mb-1.5 font-mono text-[12.5px] [animation-delay:.55s] ${mute}`}>hello, I&rsquo;m</p>

        <h1 ref={name} className="hero-name" aria-label="Aditya Narayan Mohankudo">
          <span className="l1">
            <Letters text="Aditya" start={0} />
          </span>
          <span className="l2">
            <span>
              <Letters text="Narayan" start={6} />
            </span>
            <em>
              <Letters text="Mohankudo" start={13} />
            </em>
            <span ref={badgeHome} className="hero-badge-home" aria-hidden />
          </span>
        </h1>

        <p
          ref={role}
          className="hero-role hero-in mt-[clamp(14px,2.4vh,26px)] max-w-[min(54ch,100%)] font-display text-[clamp(19px,1.85vw,29px)] font-medium leading-[1.25] tracking-[-0.025em] [animation-delay:.7s]"
        >
          {ROLE_WORDS.map((w, i) => (
            <span key={i}>
              <span className={w.hl ? "w hl" : "w"}>{w.text}</span>{" "}
            </span>
          ))}
        </p>

        <div className="hero-meta hero-in mt-[clamp(18px,3vh,32px)] grid grid-cols-[1fr_1fr_auto] gap-7 border-t border-[#1c1a17]/15 pt-4 [animation-delay:.85s] max-[759px]:grid-cols-2 max-[759px]:gap-[18px] dark:border-[#f3e8d6]/12">
          <div>
            <div className={`${label} mb-1.5`}>Find me</div>
            <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[14.5px]">
              <a href="https://github.com/devnucleus950" target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
              <a href="#contact">Email ↗</a>
              <a href="#resume">Résumé ↗</a>
            </div>
          </div>
          <div>
            <div className={`${label} mb-1.5`}>Local time</div>
            <div className="text-[14.5px] leading-[1.4]">
              <span className="hero-live" />
              <span ref={time}>&nbsp;</span>
              <br />
              <span ref={status} className={`text-[13px] ${mute}`}>
                &nbsp;
              </span>
            </div>
          </div>
          <div className={`hero-cue flex items-center gap-2.5 self-end max-[759px]:hidden ${label}`}>
            <i />
            scroll
          </div>
        </div>
      </div>

      {/* fixed to the viewport: starts beside the surname, then docks bottom-right */}
      <a ref={badge} href="#contact" className="hero-badge" aria-label="Available for hire. Go to contact">
        <span ref={mag} className="mag">
          <svg ref={ring} viewBox="0 0 120 120" aria-hidden>
            <defs>
              <path id="hero-badge-circle" d="M60 60 m-48 0 a48 48 0 1 1 96 0 a48 48 0 1 1 -96 0" />
            </defs>
            <text>
              <textPath href="#hero-badge-circle">available for hire ✦ let&rsquo;s work together ✦ </textPath>
            </text>
          </svg>
          <span className="dot" aria-hidden>
            <i className="s">✦</i>
            <i className="a">↗</i>
          </span>
          <span className="tip" aria-hidden>
            Let&rsquo;s talk
          </span>
        </span>
      </a>
    </section>
  );
}
