"use client";

import { useEffect, useState } from "react";

const HOLD_MS = 3200; // how long the final value stays before the count restarts
const RESTART_GAP_MS = 500;

/**
 * Counts a value like "3+" up from 0 (ease-out), holds it, then restarts — every time.
 * Width is reserved by the full value; screen readers read the final value only.
 * Reduced motion: CSS shows the final value statically and no timers run. No JS: final value shows.
 */
export function CountUp({ value, delay = 0, duration = 1300 }: { value: string; delay?: number; duration?: number }) {
  const match = /^(\d+)(.*)$/.exec(value);
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : "";
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout>;

    const run = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) {
          raf = requestAnimationFrame(step);
        } else {
          timer = setTimeout(() => {
            setN(0);
            timer = setTimeout(run, RESTART_GAP_MS);
          }, HOLD_MS);
        }
      };
      raf = requestAnimationFrame(step);
    };

    timer = setTimeout(run, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay, duration]);

  return (
    <span className="ty-wrap tabular-nums">
      <span className="sr-only">{value}</span>
      <span className="ty-full" aria-hidden>{value}</span>
      <span className="ty-live" aria-hidden data-count>{n}{suffix}</span>
    </span>
  );
}
