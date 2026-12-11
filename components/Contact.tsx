"use client";

/**
 * Contact: the page's last section.
 *
 * 1. Two crossing marquee tapes. The front one is a lit sign ("Available for hire ✦ …")
 *    with bulbs along its edges (they light and chase at night); the back one rolls the
 *    stack the other way. Both roll slowly on their own, much faster while you scroll,
 *    and follow the scroll direction.
 * 2. A giant "Let's talk." whose letters rise in when seen and lift toward the cursor.
 *    The empty slot after it (#contact-badge-slot) is where the hero's "available for
 *    hire" badge lands — Hero.tsx moves the badge there.
 * 3. Email (with a copy button), GitHub, and LinkedIn / CV when those are filled in
 *    lib/content.ts.
 *
 * Styles: globals.css, "Contact" block.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from "@/lib/content";

const TAPE_A = ["Available for hire", "Let’s work together", "Hire me", "Open to work", "Let’s build something"];
const TAPE_B = ["Full-stack", "Next.js", "Node", "Python", "Kubernetes", "ML", "PostgreSQL", "TypeScript"];

function Tape({ words, star }: { words: string[]; star: string }) {
  return (
    <>
      {words.map((w) => (
        <span key={w}>
          {w}
          <i>{star}</i>
        </span>
      ))}
    </>
  );
}

function Letters({ text, start }: { text: string; start: number }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span key={i} className="ch" aria-hidden>
          <span style={{ "--i": start + i } as CSSProperties}>
            <b>{c}</b>
          </span>
        </span>
      ))}
    </>
  );
}

export default function Contact() {
  const trackA = useRef<HTMLDivElement>(null);
  const trackB = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState<null | boolean>(null);
  // how many copies of each tape's words we need to cover the screen twice
  const [reps, setReps] = useState(4);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = trackA.current!, b = trackB.current!;

    // one copy's width = the distance after which the loop repeats seamlessly
    let loopA = 1, loopB = 1;
    const measure = () => {
      const n = a.children.length / TAPE_A.length || 1;
      loopA = a.scrollWidth / n;
      loopB = b.scrollWidth / (b.children.length / TAPE_B.length || 1);
      const need = Math.ceil((window.innerWidth * 1.4 * 2) / Math.max(1, Math.min(loopA, loopB))) + 1;
      if (need !== reps) setReps(need);
    };

    // "Let's talk." rises in once it is on screen
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && big.current?.classList.add("in")), { threshold: 0.3 });
    io.observe(big.current!);

    const letters = [...big.current!.querySelectorAll<HTMLElement>(".ch b")].map((el) => ({ el, lift: 0, rot: 0 }));
    let cmx = -9999, cmy = -9999;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cmx = e.clientX;
      cmy = e.clientY;
    };
    const onLeave = () => (cmx = cmy = -9999);

    let posA = 0, posB = 0, lastY = window.scrollY, vel = 0, dir = 1, raf = 0;
    const frame = () => {
      const dt = 1 / 60, y = window.scrollY;
      vel += ((y - lastY) / dt - vel) * 0.12;
      lastY = y;
      if (Math.abs(vel) > 30) dir = vel > 0 ? 1 : -1;
      const boost = reduced ? 0 : Math.min(9, Math.abs(vel) / 120);
      posA = (((posA + dir * (60 + boost * 180) * dt) % loopA) + loopA) % loopA;
      posB = (((posB - dir * (40 + boost * 130) * dt) % loopB) + loopB) % loopB;
      a.style.transform = `translateX(${(-posA).toFixed(1)}px)`;
      b.style.transform = `translateX(${(posB - loopB).toFixed(1)}px)`;

      // letters lift toward a nearby cursor (only worth doing while on screen)
      const r0 = big.current!.getBoundingClientRect();
      if (r0.bottom > 0 && r0.top < window.innerHeight) {
        for (const l of letters) {
          const r = l.el.parentElement!.parentElement!.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const k = reduced ? 0 : Math.max(0, 1 - Math.hypot(cmx - cx, cmy - cy) / 240);
          l.lift += (-k * k * r.height * 0.09 - l.lift) * 0.14;
          l.rot += (k * Math.sign(cmx - cx) * 5 * k - l.rot) * 0.14;
          l.el.style.transform = Math.abs(l.lift) > 0.05 ? `translateY(${l.lift.toFixed(2)}px) rotate(${l.rot.toFixed(2)}deg)` : "";
        }
      }
      raf = requestAnimationFrame(frame);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reps]);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      ok = true;
    } catch {}
    setCopied(ok);
    window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <section id="contact" aria-label="Contact" className="ct">
      <div className="ct-tapes" aria-hidden>
        <div className="ct-tape b">
          <div ref={trackB} className="ct-track">
            {Array.from({ length: reps }, (_, i) => (
              <Tape key={i} words={TAPE_B} star="●" />
            ))}
          </div>
        </div>
        <div className="ct-tape a">
          <div ref={trackA} className="ct-track">
            {Array.from({ length: reps }, (_, i) => (
              <Tape key={i} words={TAPE_A} star="✦" />
            ))}
          </div>
        </div>
      </div>

      <div className="px-[max(5vw,18px)] pb-[clamp(50px,10vh,110px)] pt-[clamp(40px,8vh,90px)]">
        <div className="ct-label">Contact</div>
        <h2 ref={big} className="ct-big" aria-label="Let's talk.">
          <span>
            <Letters text="Let’s" start={0} />
          </span>
          <em>
            <Letters text="talk." start={5} />
          </em>
          <span id="contact-badge-slot" className="ct-slot" aria-hidden />
        </h2>
        <p className="mt-[clamp(18px,3vh,30px)] max-w-[40ch] font-display text-[clamp(18px,1.7vw,26px)] font-medium leading-[1.3] tracking-[-0.02em] opacity-80">
          Got a role, an internship, or an idea that needs building? I reply within a day.
        </p>

        <div className="mt-[clamp(26px,5vh,48px)] flex flex-wrap items-center gap-x-[18px] gap-y-3.5">
          <a className="ct-addr" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <button type="button" className={`ct-copy${copied ? " ok" : ""}`} onClick={copy}>
            <span aria-live="polite">{copied === null ? "Copy email" : copied ? "Copied ✓" : "Select & copy"}</span>
          </button>
        </div>

        <div className="mt-[22px] flex flex-wrap gap-2.5">
          <a className="ct-pill" href={GITHUB} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
            </svg>
            GitHub <span className="arr">↗</span>
          </a>
          {LINKEDIN && (
            <a className="ct-pill" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
              </svg>
              LinkedIn <span className="arr">↗</span>
            </a>
          )}
          {CV_URL && (
            <a className="ct-pill cv" href={CV_URL} download>
              Download CV <span className="arr">↓</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
