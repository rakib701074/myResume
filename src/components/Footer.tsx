import Link from "next/link";
import { Mail } from "lucide-react";
import { profile } from "@/content/profile";
import { Reveal } from "./Reveal";
import { GithubIcon, LinkedinIcon } from "./icons";

const links = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#projects", label: "Projects" },
  { href: "/#services", label: "Services" },
  { href: "/resume", label: "Resume" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  const { github, linkedin, email } = profile.contact;
  const social = "rounded-full border border-border p-2 text-muted transition-colors hover:border-accent hover:text-text";
  return (
    <footer className="mt-24 border-t border-border">
      <Reveal className="stagger mx-auto grid max-w-6xl gap-6 px-4 pb-24 pt-10 text-sm text-muted md:grid-cols-3 md:items-center">
        <div className="flex items-center gap-3">
          <span className="btn-primary flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold" aria-hidden>SK</span>
          <p className="leading-tight">
            <span className="block font-semibold text-text">{profile.name}</span>
            <span className="block text-xs">{profile.company.role}, {profile.company.name}</span>
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 md:justify-center">
          {links.map((l) => <Link key={l.href} href={l.href} className="transition-colors hover:text-text">{l.label}</Link>)}
        </nav>
        <div className="flex flex-col gap-3 md:items-end">
          <ul className="flex gap-2">
            {github && <li><a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={`${social} block`}><GithubIcon className="h-4 w-4" /></a></li>}
            {linkedin && <li><a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={`${social} block`}><LinkedinIcon className="h-4 w-4" /></a></li>}
            {email && <li><a href={`mailto:${email}`} aria-label="Email" className={`${social} block`}><Mail className="h-4 w-4" aria-hidden /></a></li>}
          </ul>
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved. · {profile.location}</p>
        </div>
      </Reveal>
    </footer>
  );
}
