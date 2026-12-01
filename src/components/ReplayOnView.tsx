"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { observeInView, prefersReducedMotion } from "@/lib/inView";

/**
 * Wraps the hero so its load-time CSS entrance (mask reveal, slide-in, rise-in) plays again each time the hero
 * scrolls back into view. Looping pieces (typing title, chips, counter) keep running on their own and are skipped:
 * mark such subtrees with `data-no-replay`.
 */
export function ReplayOnView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let wasOut = false;
    return observeInView(
      el,
      (visible) => {
        if (!visible) {
          wasOut = true;
          return;
        }
        if (!wasOut) return;
        wasOut = false;
        for (const a of el.getAnimations({ subtree: true })) {
          const name = (a as CSSAnimation).animationName;
          const target = (a.effect as KeyframeEffect | null)?.target as Element | null;
          if (!name || name === "caret-blink" || target?.closest("[data-no-replay]")) continue;
          a.cancel();
          a.play();
        }
      },
      { minRatio: 0.4, minPx: Infinity },
    );
  }, []);

  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
