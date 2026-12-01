"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 1700;
const GAP_MS = 350;
const START_MS = 450; // lets the hero mask-reveal finish its first beat

/**
 * Types each title left-to-right, holds, erases, then moves on.
 * - Screen readers get one stable label (`full`); the animated text is aria-hidden.
 * - Reduced motion: CSS hides the animated span and shows `full` statically (and no timers run).
 * - No JS: the <noscript> fallback shows the full title.
 */
export function TypingTitle({ titles, full }: { titles: string[]; full: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let i = 0;
    let n = 0;
    let erasing = false;

    const tick = () => {
      const word = titles[i];
      if (!erasing) {
        n += 1;
        setText(word.slice(0, n));
        if (n === word.length) {
          erasing = true;
          timer = setTimeout(tick, HOLD_MS);
          return;
        }
        timer = setTimeout(tick, TYPE_MS);
      } else {
        n -= 1;
        setText(word.slice(0, n));
        if (n === 0) {
          erasing = false;
          i = (i + 1) % titles.length;
          timer = setTimeout(tick, GAP_MS);
          return;
        }
        timer = setTimeout(tick, ERASE_MS);
      }
    };

    timer = setTimeout(tick, START_MS);
    return () => clearTimeout(timer);
  }, [titles]);

  return (
    <p className="mt-2 text-2xl font-semibold leading-tight sm:text-4xl">
      <span className="sr-only">{full}</span>
      <span className="typing-anim block min-h-[1.25em]" aria-hidden>
        <span className="gradient-text">{text}</span>
        <span className="typing-caret" />
      </span>
      <span className="typing-static" aria-hidden>
        {titles.map((t) => (
          <span key={t} className="block">{t}</span>
        ))}
      </span>
      <noscript>
        <span className="block">{full}</span>
      </noscript>
    </p>
  );
}
