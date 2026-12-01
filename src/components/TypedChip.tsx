"use client";

import { useEffect, useState, type ReactNode } from "react";

const TYPE_MS = 55;
const ERASE_MS = 30;
const HOLD_MS = 2400;
const GAP_MS = 500;
const LEAD_MS = 250; // typing begins shortly after the chip has started sliding in

/**
 * Floating hero chip: slides in from the left, then types its label, holds, erases and types again — every time.
 * - Chips use different `delay`s, so they never erase/retype in lockstep.
 * - Width is reserved by the full (hidden) label, so typing causes no layout shift.
 * - Screen readers read one stable label; the animated text is aria-hidden.
 * - Reduced motion: CSS shows the full label statically and no timers run. No JS: full label shows.
 */
export function TypedChip({ label, delay, className, children }: { label: string; delay: number; className: string; children: ReactNode }) {
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let n = 0;
    let erasing = false;

    const tick = () => {
      if (!erasing) {
        n += 1;
        setTyped(label.slice(0, n));
        if (n === label.length) {
          erasing = true;
          timer = setTimeout(tick, HOLD_MS);
          return;
        }
        timer = setTimeout(tick, TYPE_MS);
      } else {
        n -= 1;
        setTyped(label.slice(0, n));
        if (n === 0) {
          erasing = false;
          timer = setTimeout(tick, GAP_MS);
          return;
        }
        timer = setTimeout(tick, ERASE_MS);
      }
    };

    timer = setTimeout(() => {
      setStarted(true);
      tick();
    }, delay + LEAD_MS);
    return () => clearTimeout(timer);
  }, [label, delay]);

  return (
    <li className={`glass slide-in absolute flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${className}`} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
      <span className="ty-wrap">
        <span className="sr-only">{label}</span>
        <span className="ty-full" aria-hidden>{label}</span>
        <span className="ty-live" aria-hidden>
          {typed}
          {started && <span className="typing-caret" />}
        </span>
      </span>
    </li>
  );
}
