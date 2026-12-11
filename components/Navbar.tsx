"use client";

/**
 * Corner navbar (inspired by iverson.inc)
 * - A 200px frosted card pinned to the top-left corner.
 * - Open at the top of the page; folds into a slim bar once you scroll.
 * - Click the bar to open/close. Scroll back to the top and it opens by itself.
 * - One dot glides to whichever link you hover.
 * - A sun/moon switch in the top bar flips the whole site between light and dark.
 *
 * Styling is all Tailwind. Animation is GSAP.
 */

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ThemeSwitch from "@/components/ThemeSwitch";

gsap.registerPlugin(useGSAP);

export type NavLink = { label: string; href: string };

const DEFAULT_LINKS: NavLink[] = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Resume", href: "#resume" },
  { label: "Contact", href: "#contact" },
];

const HEAD = 43; // px: the bar that stays visible when folded
const TOP_ZONE = 40; // px from the top that counts as "at the top"
const CLOSE_AFTER = 80; // after opening it mid-page, fold again once you scroll this far
const PHONE = 760; // below this width the card starts folded

export default function Navbar({
  logo = "ADITYA",
  footLeft = "AM",
  footRight = "2026",
  links = DEFAULT_LINKS,
}: {
  logo?: string;
  footLeft?: string;
  footRight?: string;
  links?: NavLink[];
}) {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const logoEl = useRef<HTMLSpanElement>(null);
  const nav = useRef<HTMLElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const foot = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const card = root.current!;
      const items = gsap.utils.toArray<HTMLLIElement>("li", nav.current);
      const D = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;

      // The card is always full size; we only change how much of it is visible.
      const openClip = "inset(0px 0px 0px 0px round 4px)";
      const closedClip = () => `inset(0px 0px ${card.offsetHeight - HEAD}px 0px round 4px)`;

      let isOpen = true;
      let openedAt = 0;
      let tl: gsap.core.Timeline | null = null;

      const markHover = (li: HTMLLIElement | null) =>
        items.forEach((x) => (x.dataset.on = String(x === li)));

      const hideDot = contextSafe!(() => {
        gsap.to(dot.current, { opacity: 0, duration: 0.3 * D });
        markHover(null);
      });

      const moveDot = contextSafe!((li: HTMLLIElement) => {
        if (!isOpen) return;
        gsap.to(dot.current, {
          y: li.offsetTop + li.offsetHeight / 2,
          opacity: 1,
          duration: 0.5 * D,
          ease: "expo.out",
        });
        markHover(li);
      });

      const setOpen = contextSafe!((v: boolean) => {
        if (v === isOpen) return;
        isOpen = v;
        btn.current!.setAttribute("aria-expanded", String(v));
        nav.current!.style.pointerEvents = v ? "auto" : "none";
        tl?.kill();
        tl = gsap.timeline();

        if (v) {
          openedAt = window.scrollY;
          tl.to(bg.current, { clipPath: openClip, duration: 0.75 * D, ease: "expo.inOut" }, 0)
            .to(logoEl.current, { scale: 1.12, duration: 0.75 * D, ease: "expo.inOut" }, 0)
            .fromTo(
              items,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7 * D, stagger: 0.05 * D, ease: "expo.out" },
              0.35 * D,
            )
            .to(foot.current, { opacity: 1, duration: 0.4 * D }, 0.5 * D);
        } else {
          hideDot();
          tl.to(items, { opacity: 0, duration: 0.22 * D, stagger: { each: 0.025 * D, from: "end" } }, 0)
            .to(foot.current, { opacity: 0, duration: 0.2 * D }, 0)
            .to(bg.current, { clipPath: closedClip(), duration: 0.65 * D, ease: "expo.inOut" }, 0.12 * D)
            .to(logoEl.current, { scale: 1, duration: 0.65 * D, ease: "expo.inOut" }, 0.12 * D);
        }
      });

      // On phones the open card would cover the hero, so there it stays folded until tapped.
      const phone = () => window.innerWidth < PHONE;
      // Starting state: open at the top (on bigger screens), folded if the page loads scrolled down.
      gsap.set(logoEl.current, { scale: 1.12 });
      if (window.scrollY > TOP_ZONE || phone()) {
        isOpen = false;
        btn.current!.setAttribute("aria-expanded", "false");
        nav.current!.style.pointerEvents = "none";
        gsap.set(bg.current, { clipPath: closedClip() });
        gsap.set([...items, foot.current], { opacity: 0 });
        gsap.set(logoEl.current, { scale: 1 });
      }

      // Lenis still moves the real window scroll, so a plain scroll listener works with it.
      const onScroll = () => {
        const y = window.scrollY;
        if (y <= TOP_ZONE) {
          if (!phone()) setOpen(true);
        }
        else if (isOpen && Math.abs(y - openedAt) > CLOSE_AFTER) setOpen(false);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && isOpen && (window.scrollY > TOP_ZONE || phone())) setOpen(false);
      };
      const onToggle = () => setOpen(!isOpen);
      const onFocusOut = (e: FocusEvent) => {
        if (!nav.current!.contains(e.relatedTarget as Node)) hideDot();
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("keydown", onKey);
      btn.current!.addEventListener("click", onToggle);
      nav.current!.addEventListener("mouseleave", hideDot);
      nav.current!.addEventListener("focusout", onFocusOut);

      const offs = items.map((li) => {
        const a = li.querySelector("a")!;
        const enter = () => moveDot(li);
        const pick = () => (window.scrollY > TOP_ZONE || phone()) && setOpen(false);
        li.addEventListener("mouseenter", enter);
        a.addEventListener("focus", enter);
        a.addEventListener("click", pick);
        return () => {
          li.removeEventListener("mouseenter", enter);
          a.removeEventListener("focus", enter);
          a.removeEventListener("click", pick);
        };
      });

      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("keydown", onKey);
        btn.current?.removeEventListener("click", onToggle);
        nav.current?.removeEventListener("mouseleave", hideDot);
        nav.current?.removeEventListener("focusout", onFocusOut);
        offs.forEach((off) => off());
      };
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      className="pointer-events-none fixed left-4 top-4 z-50 h-[283px] w-[200px] font-sans text-[#1c1a17] lg:left-5 dark:text-white lg:top-6"
    >
      {/* frosted glass card — GSAP animates its clip-path to fold/unfold it */}
      <div
        ref={bg}
        className="absolute inset-0 rounded-[4px] bg-[rgba(250,249,245,0.82)] shadow-[inset_0_0_0_1px_rgba(28,26,23,0.08)] backdrop-blur-[10px] transition-colors duration-700 dark:bg-[rgba(42,42,42,0.9)] dark:shadow-none"
        style={{ clipPath: "inset(0px 0px 0px 0px round 4px)" }}
      />

      {/* the whole top bar is the toggle */}
      <button
        ref={btn}
        aria-expanded="true"
        aria-controls="corner-nav"
        aria-label="Toggle menu"
        className="pointer-events-auto absolute left-0 top-0 flex h-[43px] w-full cursor-pointer items-center justify-between p-3 focus-visible:rounded-[4px] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-current"
      >
        <span
          ref={logoEl}
          className="inline-block origin-left text-[17px] font-extrabold leading-none tracking-[-0.05em]"
        >
          {logo}
        </span>
        <span aria-hidden className="flex gap-[3px] py-1.5 pl-1.5">
          <i className="block size-[3px] rounded-full bg-current" />
          <i className="block size-[3px] rounded-full bg-current" />
        </span>
      </button>

      {/* sits on top of the bar (a button can't contain another button), left of the dots */}
      <ThemeSwitch className="pointer-events-auto absolute right-9 top-[10.5px]" />

      <nav
        ref={nav}
        id="corner-nav"
        aria-label="Main"
        className="pointer-events-auto relative mt-[65px] px-3 text-[20px] leading-[1.4]"
      >
        {/* the single dot that slides to the hovered link */}
        <span
          ref={dot}
          className="pointer-events-none absolute left-3 top-0 -mt-[3px] size-1.5 rounded-full bg-current opacity-0"
        />
        <ul>
          {links.map((l) => (
            <li key={l.href} data-on="false" className="group">
              <a
                href={l.href}
                className="inline-block opacity-60 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[on=true]:translate-x-3 group-data-[on=true]:opacity-100 focus-visible:translate-x-3 focus-visible:opacity-100 focus-visible:outline-none"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div
        ref={foot}
        className="absolute bottom-2.5 left-3 right-3 flex justify-between font-mono text-[10px] leading-none tracking-[0.04em] text-[#1c1a17]/45 dark:text-white/45"
      >
        <span>{footLeft}</span>
        <span>{footRight}</span>
      </div>
    </header>
  );
}
