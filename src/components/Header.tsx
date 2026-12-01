"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks, profile } from "@/content/profile";
import { ThemeToggle } from "./ThemeToggle";

const sectionIds = navLinks.filter((l) => l.href.startsWith("/#")).map((l) => l.href.slice(2));

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const pathname = usePathname();

  // Highlight the section currently under the header on the home page.
  useEffect(() => {
    if (pathname !== "/" || typeof IntersectionObserver === "undefined") return;
    const els = sectionIds.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < 200 && setActive("");
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && active === "";
    return href.startsWith("/#") ? pathname === "/" && active === href.slice(2) : pathname === href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="btn-primary flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold" aria-hidden>SK</span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{profile.name}</span>
            <span className="block text-[11px] text-muted">{profile.shortTitle}</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm xl:flex">
          {navLinks.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              style={{ "--d": `${i * 50}ms` } as React.CSSProperties}
              aria-current={isActive(l.href) ? "true" : undefined}
              className={`rise-in relative py-1 transition-colors hover:text-text after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-300 ${
                isActive(l.href) ? "text-accent after:scale-x-100" : "text-muted after:scale-x-0"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/#contact" className="btn-primary hidden rounded-full px-4 py-2 text-sm font-medium sm:inline-block">
            Contact Me
          </Link>
          <button
            className="rounded-lg border border-border p-2 xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="fade-up border-t border-border bg-bg px-4 py-3 xl:hidden">
          <ul className="grid gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? "true" : undefined}
                  className={`block rounded px-2 py-2 hover:bg-surface hover:text-text ${isActive(l.href) ? "text-accent" : "text-muted"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
