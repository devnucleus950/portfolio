"use client";

/**
 * Sun / moon switch for the whole site.
 *
 * The theme lives in one place: the `data-theme` attribute on <html>
 * ("light" or "dark"). CSS reads it (Tailwind `dark:` classes and the rules in
 * globals.css), so flipping it recolours everything without React re-rendering.
 * A tiny script in app/layout.tsx sets it from localStorage before the first
 * paint, so a returning visitor never sees the wrong theme flash.
 */

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};
const isDark = () => document.documentElement.dataset.theme === "dark";

// className should include a position (default "relative"); the knob is placed inside it
export default function ThemeSwitch({ className = "relative" }: { className?: string }) {
  // read the attribute; on the server we assume light (the default)
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={`h-[22px] w-[40px] shrink-0 cursor-pointer rounded-full bg-[#d9d4c8] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:bg-[#30345a] ${className}`}
    >
      <i
        aria-hidden
        className="absolute left-[3px] top-[3px] size-4 rounded-full bg-[#ffcf4a] shadow-[0_0_0_3px_rgba(255,207,74,0.25)] transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.6,0,0.2,1)] dark:translate-x-[18px] dark:bg-[#f3ecd6] dark:shadow-[inset_-5px_-2px_0_#c9c0a6]"
      />
    </button>
  );
}
