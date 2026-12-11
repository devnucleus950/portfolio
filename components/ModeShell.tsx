"use client";

/**
 * Picks which of the two modes you see:
 *  - "village": the isometric map (components/village/*)
 *  - "page":    the normal scrolling page (the children passed in from app/page.tsx)
 *
 * Both read their text from lib/content.ts. The two buttons top-right switch
 * mode, and (in the village only) day/night.
 */

import { useEffect, useState, type ReactNode } from "react";
import Navbar from "@/components/Navbar";
import VillageScene from "@/components/village/VillageScene";
import type { Theme } from "@/components/village/geometry";

type Mode = "village" | "page";

const pill =
  "rounded-[4px] bg-[rgba(28,23,18,0.88)] px-3 py-2 font-mono text-[11px] leading-none text-white backdrop-blur-[10px] transition-colors hover:bg-[#1c1712] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

export default function ModeShell({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("village");
  const [theme, setTheme] = useState<Theme>("day");

  // The village is one screen, so it must not scroll. Back on the page, start at the top.
  useEffect(() => {
    if (mode === "village") {
      window.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mode]);

  return (
    <>
      <div className="fixed right-4 top-4 z-[60] flex gap-1.5 lg:right-5 lg:top-6">
        {mode === "village" && (
          <button
            onClick={() => setTheme((t) => (t === "day" ? "night" : "day"))}
            aria-pressed={theme === "night"}
            aria-label="Toggle night"
            className={pill}
          >
            {theme === "day" ? "☾ night" : "☀ day"}
          </button>
        )}
        <button onClick={() => setMode((m) => (m === "village" ? "page" : "village"))} className={pill}>
          {mode === "village" ? "normal page" : "village"}
        </button>
      </div>

      {mode === "village" ? (
        <VillageScene theme={theme} />
      ) : (
        <>
          <Navbar />
          {children}
        </>
      )}
    </>
  );
}
