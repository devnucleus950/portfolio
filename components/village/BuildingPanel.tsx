"use client";

// The card that opens when you click a building. It reads its text from
// lib/content.ts, the same data the normal page uses.

import { useEffect, useRef } from "react";
import { ABOUT, EMAIL, GITHUB, MORE_LINK, PROJECTS, SKILL_GROUPS } from "@/lib/content";
import { BUILDINGS, type BuildingId } from "./geometry";

const link = "underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

function Body({ id }: { id: BuildingId }) {
  if (id === "about") {
    return (
      <div className="space-y-4 text-[15px] leading-[1.55] text-white/80">
        <p className="text-[22px] font-medium leading-[1.15] tracking-[-0.02em] text-white">{ABOUT.name}</p>
        <p>{ABOUT.line}</p>
        {ABOUT.paragraphs.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p className="font-mono text-xs text-white/50">{ABOUT.school}</p>
      </div>
    );
  }
  if (id === "projects") {
    return (
      <ul className="space-y-5">
        {PROJECTS.map((p) => (
          <li key={p.n} className="border-t border-white/10 pt-4 first:border-0 first:pt-0">
            <div className="flex items-baseline justify-between font-mono text-xs text-white/50">
              <span>{p.n}</span>
              <span>{p.date}</span>
            </div>
            <h3 className="mt-1 text-xl font-extrabold uppercase tracking-[-0.03em]">{p.title}</h3>
            <p className="mt-1.5 text-[14.5px] leading-[1.45] text-white/75">{p.impact}</p>
            <p className="mt-2 font-mono text-[11.5px] text-white/45">{p.stack.join(" · ")}</p>
            <a href={p.href} target="_blank" rel="noreferrer" className={`mt-2 inline-block font-mono text-xs ${link}`}>
              {p.cta} ↗
            </a>
          </li>
        ))}
        <li className="border-t border-white/10 pt-4">
          <a href={MORE_LINK} target="_blank" rel="noreferrer" className={`font-mono text-xs ${link}`}>
            the rest of the laundry on GitHub ↗
          </a>
        </li>
      </ul>
    );
  }
  if (id === "skills") {
    return (
      <div className="space-y-4">
        {SKILL_GROUPS.map((g) => (
          <div key={g.label}>
            <div className="font-mono text-xs text-white/45">{g.label}</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <span key={s} className="rounded-[4px] bg-white/10 px-2 py-1 text-[13px]">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-4 text-[15px] leading-[1.55] text-white/80">
      <p>Say hello. I read everything.</p>
      <p>
        <a href={`mailto:${EMAIL}`} className={link}>
          {EMAIL}
        </a>
      </p>
      <p>
        <a href={GITHUB} target="_blank" rel="noreferrer" className={link}>
          github.com/devnucleus950 ↗
        </a>
      </p>
    </div>
  );
}

export default function BuildingPanel({ id, onClose }: { id: BuildingId; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const spec = BUILDINGS.find((b) => b.id === id)!;

  // move keyboard focus into the panel when it opens
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
  }, [id]);

  return (
    <aside
      role="dialog"
      aria-labelledby="village-panel-title"
      className="village-panel-in absolute z-30 flex max-h-[58vh] flex-col rounded-[6px] bg-[rgba(28,23,18,0.92)] text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)] backdrop-blur-[10px] max-md:inset-x-3 max-md:bottom-3 md:bottom-6 md:right-6 md:top-20 md:max-h-none md:w-[min(420px,40vw)]"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div>
          <div className="font-mono text-[11px] text-white/45">{spec.name}</div>
          <h2 id="village-panel-title" className="text-[26px] font-extrabold uppercase leading-none tracking-[-0.04em]">
            {spec.role}
          </h2>
        </div>
        <button
          ref={closeBtn}
          onClick={onClose}
          aria-label="Close"
          className="grid size-9 place-items-center rounded-full bg-white/10 text-lg leading-none transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          ×
        </button>
      </div>
      <div className="overflow-y-auto overscroll-contain px-5 py-5">
        <Body id={id} />
      </div>
    </aside>
  );
}
