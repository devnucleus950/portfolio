"use client";

/**
 * The footer under the page.
 *
 * The page content sits in a `.page-sheet` (z-index 2, page background) and this footer
 * comes right after it with `position: sticky; bottom: 0` (z-index 1). So when you scroll
 * past the end, the sheet slides up off the footer like a lifted page.
 *
 * Each frame we measure how much of the footer is showing (0 → 1) and use it to:
 *   - round the sheet's bottom corners and give it a shadow (--rad, --sh on the sheet)
 *   - drift the footer content in a bit slower than the page (parallax)
 *   - raise the giant "Aditya" letter by letter
 * The letters also lift toward the cursor, like the name in the hero.
 *
 * Styles: globals.css, "The lift + reveal" block.
 */

import { useEffect, useRef, type MouseEvent } from "react";
import { GITHUB } from "@/lib/content";
import { scrollToY } from "@/lib/lenis";

const NAME = "Aditya";
const SCALE = 0.78; // the name spans this share of the width, left-aligned

export default function SiteFooter() {
  const foot = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const f = foot.current!, inn = inner.current!, nm = name.current!;
    const sheet = f.previousElementSibling as HTMLElement | null; // the .page-sheet right before us
    const rise = [...nm.querySelectorAll<HTMLElement>(".ch > span")];
    const letters = [...nm.querySelectorAll<HTMLElement>(".ch b")].map((el) => ({ el, lift: 0, rot: 0 }));
    const smooth = (t: number) => t * t * (3 - 2 * t);

    // size the name so it spans SCALE of the content width
    const fit = () => {
      nm.style.setProperty("--fs", "100px");
      const pad = parseFloat(getComputedStyle(inn).paddingLeft);
      nm.style.setProperty("--fs", `${((100 * (inn.clientWidth - pad * 2)) / nm.scrollWidth) * SCALE}px`);
    };

    let cmx = -9999, cmy = -9999;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cmx = e.clientX;
      cmy = e.clientY;
    };

    let raf = 0;
    const frame = () => {
      const H = window.innerHeight, small = window.innerWidth < 760;
      const rh = f.offsetHeight;
      const bottom = sheet ? sheet.getBoundingClientRect().bottom : H;
      const shown = Math.min(1, Math.max(0, (H - bottom) / rh));
      if (sheet) {
        sheet.style.setProperty("--rad", `${(Math.min(1, shown * 3) * (small ? 22 : 40)).toFixed(1)}px`);
        sheet.style.setProperty("--sh", (Math.min(1, shown * 2) * 0.55).toFixed(3));
      }
      if (shown > 0 || f.dataset.was !== "0") {
        inn.style.transform = reduced ? "" : `translateY(${(-(1 - shown) * rh * 0.35).toFixed(1)}px)`;
        base.current!.style.opacity = reduced ? "" : smooth(Math.min(1, Math.max(0, (shown - 0.75) / 0.25))).toFixed(3);
        rise.forEach((el, i) => {
          const t = reduced ? 1 : smooth(Math.min(1, Math.max(0, shown * 1.6 - 0.35 - i * 0.045) / 0.5));
          el.style.transform = t < 1 ? `translateY(${((1 - t) * 105).toFixed(1)}%) rotate(${((1 - t) * 7).toFixed(2)}deg)` : "";
        });
        for (const l of letters) {
          const r = l.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const k = reduced ? 0 : Math.max(0, 1 - Math.hypot(cmx - cx, cmy - cy) / 300);
          l.lift += (-k * k * r.height * 0.08 - l.lift) * 0.14;
          l.rot += (k * Math.sign(cmx - cx) * 4 * k - l.rot) * 0.14;
          l.el.style.transform = Math.abs(l.lift) > 0.05 ? `translateY(${l.lift.toFixed(2)}px) rotate(${l.rot.toFixed(2)}deg)` : "";
        }
      }
      f.dataset.was = shown > 0 ? "1" : "0";
      raf = requestAnimationFrame(frame);
    };

    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });
    const tick = () => {
      if (time.current) time.current.textContent = fmt.format(new Date()).toLowerCase();
    };
    tick();
    const clock = window.setInterval(tick, 20000);

    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(clock);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const go = (id: string) => (e: MouseEvent) => {
    const el = id === "top" ? null : document.getElementById(id);
    if (id !== "top" && !el) return;
    e.preventDefault();
    scrollToY(el ? el.getBoundingClientRect().top + window.scrollY : 0, true);
  };

  return (
    <footer ref={foot} className="rv" aria-label="Footer">
      <div ref={inner} className="rv-inner">
        <div className="rv-top">
          <div>
            <b>Aditya Narayan Mohankudo</b>
            <br />
            full-stack developer · India
          </div>
          <nav className="rv-nav" aria-label="Footer">
            <a href="#about" onClick={go("top")}>Home</a>
            <a href="#work" onClick={go("work")}>Work</a>
            <a href="#skills" onClick={go("skills")}>Skills</a>
            <a href="#contact" onClick={go("contact")}>Contact</a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </nav>
          <div className="rv-end">
            <span className="hero-live" />
            <b ref={time}>&nbsp;</b> IST
            <br />
            <button type="button" onClick={go("top")}>
              back to top ↑
            </button>
          </div>
        </div>

        <h2 ref={name} className="rv-name" aria-label={NAME}>
          {[...NAME].map((c, i) => (
            <span key={i} className="ch" aria-hidden>
              <span>
                <b>{c}</b>
              </span>
            </span>
          ))}
        </h2>
        <div ref={base} className="rv-base">
          <span>© 2026</span>
          <span>designed &amp; built by hand</span>
        </div>
      </div>
    </footer>
  );
}
