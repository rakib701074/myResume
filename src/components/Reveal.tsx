"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { observeInView, prefersReducedMotion } from "@/lib/inView";

/**
 * Toggles `in` as the element enters and leaves the viewport, so its entrance replays every time it scrolls back
 * into view. Uses classList (no React state/re-renders) and the shared observer in lib/inView.
 * Content stays visible without JS and with reduced motion (see `.js .reveal` in globals.css).
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add("in");
      return;
    }
    return observeInView(el, (visible) => el.classList.toggle("in", visible));
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
