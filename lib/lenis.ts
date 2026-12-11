// A shared handle on the page's Lenis instance, so components can scroll
// through Lenis (instead of fighting it with window.scrollTo).

import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

/** Scroll the page to `y`. Jumps instantly unless `smooth` is set. */
export function scrollToY(y: number, smooth = false) {
  if (instance) instance.scrollTo(y, smooth ? { duration: 0.7 } : { immediate: true });
  else window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
}
