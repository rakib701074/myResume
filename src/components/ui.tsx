import type { HTMLAttributes, ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mx-auto max-w-6xl px-4 pt-24 sm:pt-28">
      <Reveal>
        <h2 id={`${id}-h`} className="heading-reveal text-2xl font-semibold tracking-tight sm:text-4xl">
          <span className="gradient-text">{title}</span>
        </h2>
        <span className="mt-3 block h-1 w-12 rounded-full bg-gradient-to-r from-accent to-accent2" aria-hidden />
        {intro && <p className="t-slide mt-4 max-w-2xl text-muted">{intro}</p>}
      </Reveal>
      <Reveal className="mt-8">{children}</Reveal>
    </section>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <li className="chip-hover rounded-full border border-border bg-bg px-3 py-1 text-xs text-muted">{children}</li>;
}

export function Card({ children, className = "", ...rest }: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return <div className={`card rounded-2xl border border-border bg-surface p-5 ${className}`} {...rest}>{children}</div>;
}
