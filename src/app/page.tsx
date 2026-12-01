import type { CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight, Bot, Briefcase, Code2, Container, Database, Download, GraduationCap, Layers, Mail, MapPin,
  Monitor, Phone, Play, Rocket, Search, Server, ShieldCheck, TestTube2, Workflow, type LucideIcon,
} from "lucide-react";
import { agents, experience, profile, projects, services, skillCategories } from "@/content/profile";
import { Badge, Card, Section } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { TypingTitle } from "@/components/TypingTitle";
import { Portrait } from "@/components/Portrait";
import { ReplayOnView } from "@/components/ReplayOnView";
import { TypedChip } from "@/components/TypedChip";
import { CountUp } from "@/components/CountUp";
import { GithubIcon } from "@/components/icons";

const introLines = profile.summary.split(/(?<=\.)\s+/);
const titleLines = profile.title.split(" | ");
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const skillIcons: Record<string, LucideIcon> = {
  Frontend: Monitor,
  Backend: Server,
  Databases: Database,
  "AI & Automation": Bot,
  "Testing & Security": ShieldCheck,
  "DevOps & Infrastructure": Container,
  "SEO & Growth": Search,
};
const skillTints = ["#4d8dff", "#2fc9a0", "#f59e42", "#8c6bff", "#ef5da8", "#38bdf8", "#a3e635"];
const serviceIcons: LucideIcon[] = [Code2, Layers, Server, Bot, Workflow, TestTube2, Search, Rocket];

// delay = when the chip starts sliding in / typing (ms); order: Web Development, Next.js & React, AI Agents, Laravel APIs
const heroChips: { label: string; Icon: LucideIcon; pos: string; delay: number }[] = [
  { label: "Web Development", Icon: Code2, pos: "left-0 top-6", delay: 900 },
  { label: "Next.js & React", Icon: Layers, pos: "right-0 top-10", delay: 1500 },
  { label: "AI Agents", Icon: Bot, pos: "-left-6 top-1/2", delay: 2100 },
  { label: "Laravel APIs", Icon: Server, pos: "-right-4 top-1/2", delay: 2700 },
];

export default function Home() {
  const { email, phone, github } = profile.contact;
  return (
    <>
      <ReplayOnView className="hero-glow relative overflow-hidden">
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="slide-in flex items-center gap-2 text-sm text-muted" style={d(0)}>
              <MapPin className="h-4 w-4" aria-hidden /> {profile.location}
            </p>
            <h1 className="mask-reveal mt-4 pb-1 text-4xl font-bold tracking-tight sm:text-6xl" style={d(120)}>
              Hi, I&apos;m <span className="gradient-text">{profile.name}</span>
            </h1>
            <TypingTitle titles={titleLines} full={profile.title} />
            <p data-testid="hero-intro" className="mt-6 max-w-xl text-lg text-muted">
              {introLines.map((line, i) => (
                <span key={line} className="slide-in block" style={d(700 + i * 150)}>{line}</span>
              ))}
            </p>
            <p className="slide-in mt-3 text-sm text-muted" style={d(1000)}>
              {profile.company.role}, <strong className="text-text">{profile.company.name}</strong>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/#contact" className="btn-primary rise-in inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium" style={d(1100)}>
                Hire Me <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href="/resume.pdf" download className="btn-ghost rise-in inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-medium" style={d(1180)}>
                Download Resume <Download className="h-4 w-4" aria-hidden />
              </a>
              <Link href="/#projects" className="rise-in inline-flex items-center gap-2 rounded-full px-3 py-3 font-medium text-muted hover:text-text" style={d(1260)}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border" aria-hidden><Play className="h-3.5 w-3.5" /></span>
                View My Work
              </Link>
            </div>
            <ul className="rise-in mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-3" style={d(1380)}>
              <li className="flex items-center gap-3">
                <Briefcase className="h-6 w-6 text-accent" aria-hidden />
                <div><span className="block font-semibold tabular-nums"><CountUp value={profile.experienceYears} delay={1450} /> Years</span><span className="block text-xs text-muted">Experience</span></div>
              </li>
              <li className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-accent" aria-hidden />
                <div><span className="sr-only">Education</span><span className="block font-semibold">BCA</span><span className="block text-xs text-muted">{profile.education.institution.split(",")[0]} ({profile.education.period})</span></div>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-6 w-6 text-accent" aria-hidden />
                <div><span className="sr-only">Location</span><span className="block font-semibold">Nagaur</span><span className="block text-xs text-muted">Rajasthan, India</span></div>
              </li>
            </ul>
          </div>

          <div className="rise-in relative mx-auto w-full max-w-sm lg:max-w-none" style={d(500)}>
            <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-br from-accent/40 to-accent2/30 blur-3xl" aria-hidden />
            <Portrait priority sizes="(min-width:1024px) 384px, (min-width:640px) 320px, 256px" className="relative mx-auto h-64 w-64 border-2 border-accent/40 shadow-2xl sm:h-80 sm:w-80 lg:h-[24rem] lg:w-[24rem]" />
            <ul className="hidden md:block" aria-label="Focus areas" data-no-replay>
              {heroChips.map(({ label, Icon, pos, delay }) => (
                <TypedChip key={label} label={label} delay={delay} className={pos}>
                  <Icon className="h-4 w-4 text-accent" aria-hidden />
                </TypedChip>
              ))}
            </ul>
            <p className="glass absolute -bottom-3 right-2 rounded-xl px-3 py-2 text-xs">
              <span className="block font-semibold">{profile.name}</span>
              <span className="text-muted">Founder, {profile.company.name}</span>
            </p>
          </div>
        </div>
      </ReplayOnView>

      <Section id="about" title="Turning Ideas Into Real Solutions">
        <div className="stagger grid items-start gap-6 lg:grid-cols-[0.8fr_1.4fr_1fr]">
          <Card className="flex items-center gap-5 lg:flex-col lg:gap-4 lg:text-center">
            <Portrait className="h-28 w-28 shrink-0 sm:h-32 sm:w-32 lg:h-40 lg:w-40" />
            <p><span className="block font-semibold">Founder</span><span className="text-sm text-muted">{profile.company.name}</span></p>
          </Card>
          <div>
            <p className="t-slide text-muted">
              I am a full-stack developer focused on building maintainable web applications. My work spans React and Next.js front-ends,
              PHP and Laravel back-ends, AI integrations, automated testing and deployment. I enjoy problem-solving, clear architecture and
              shipping software that is secure, tested and easy to operate.
            </p>
            <p className="t-slide mt-4 text-muted" style={d(250)}>
              I am the {profile.company.role} of <strong className="text-accent">{profile.company.name}</strong>, my own technology brand.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {["Maintainable architecture", "Automated testing", "Secure coding", "AI integrations"].map((t) => <Badge key={t}>{t}</Badge>)}
            </ul>
          </div>
          <Card>
            <dl className="grid gap-3 text-sm">
              {[
                ["Name", profile.name],
                ["Location", profile.location],
                ["Education", `${profile.education.degree}, ${profile.education.institution} (${profile.education.period})`],
                ["Experience", `${profile.experienceYears} Years`],
                ["Company", `${profile.company.role}, ${profile.company.name}`],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6rem_1fr] gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                  <dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </Section>

      <Section id="founder" title={`Founder — ${profile.company.name}`} intro="My personal portfolio and my company are separate: this site presents my own skills; services below are offered through RSA Tech Zone.">
        <Card className="max-w-3xl">
          <h3 className="font-semibold">{profile.company.role}, {profile.company.name}</h3>
          <p className="mt-2 text-sm text-muted">{profile.company.description}</p>
          {profile.company.website ? (
            <a href={profile.company.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-accent underline">
              Visit {profile.company.name}
            </a>
          ) : (
            <p className="mt-3 text-xs text-muted">Official website link not yet configured.</p>
          )}
        </Card>
      </Section>

      <Section id="skills" title="Technologies I Work With">
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:[&>*:last-child]:col-span-3">
          {skillCategories.map((c, i) => {
            const Icon = skillIcons[c.name] ?? Code2;
            const tint = skillTints[i % skillTints.length];
            return (
              <Card key={c.name} className="relative overflow-hidden">
                <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: tint }} aria-hidden />
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `color-mix(in srgb, ${tint} 18%, transparent)`, color: tint }}>
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {c.name}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">{c.skills.map((s) => <Badge key={s}>{s}</Badge>)}</ul>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section id="experience" title="Experience">
        <ol className="stagger space-y-4 border-l border-border pl-6">
          {experience.map((e, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[1.9rem] top-2 h-3 w-3 rounded-full bg-accent" aria-hidden />
              <Card>
                <h3 className="font-semibold">{e.role} — {e.employer}</h3>
                <p className="text-sm text-muted">{e.dates}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">{e.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
                {e.placeholder && <p className="mt-3 text-xs text-muted">Placeholder — real employment history will be added by the owner.</p>}
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="projects" title="Recent Projects" intro="Sample projects are demonstrations and will be replaced with real work.">
        <div className="stagger grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Card key={p.slug} className="flex flex-col gap-4 sm:flex-row">
              <div className="flex h-32 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/25 to-accent2/25 sm:w-40" aria-hidden>
                <Layers className="h-8 w-8 text-accent" />
              </div>
              <div className="min-w-0">
                {p.sample && <p className="mb-2 inline-block rounded border border-accent/40 bg-accent/15 px-2 py-0.5 text-xs text-text">Sample / demonstration</p>}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-muted">{p.summary}</p>
                <ul className="mt-3 flex flex-wrap gap-2">{p.stack.map((s) => <Badge key={s}>{s}</Badge>)}</ul>
                <p className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1 text-accent">
                    View details <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-text">Live Demo</a>}
                  {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-text">View Code</a>}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="ai" title="AI Agents & Automation" intro="None of these are live demos yet. Each is a conceptual design with its safety controls.">
        <div className="stagger grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <Card key={a.name}>
              <h3 className="flex items-center gap-2 font-semibold"><Bot className="h-4 w-4 text-accent" aria-hidden /> {a.name}</h3>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted">Status: {a.status}</p>
              <p className="mt-3 text-sm"><strong>Use case:</strong> {a.useCase}</p>
              <p className="mt-1 text-sm text-muted"><strong>Workflow:</strong> {a.workflow}</p>
              <p className="mt-1 text-sm text-muted"><strong>Safety:</strong> {a.safety}</p>
              <ul className="mt-3 flex flex-wrap gap-2">{a.tech.map((t) => <Badge key={t}>{t}</Badge>)}</ul>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="services" title={`Services via ${profile.company.name}`}>
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = serviceIcons[i % serviceIcons.length];
            return (
              <Card key={s.name}>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent"><Icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="mt-3 font-semibold">{s.name}</h3>
                <p className="mt-2 text-sm text-muted">{s.description}</p>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section id="education" title="My Education">
        <Card className="flex max-w-2xl items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent"><GraduationCap className="h-6 w-6" aria-hidden /></span>
          <div>
            <h3 className="font-semibold">{profile.education.degree}</h3>
            <p className="text-muted">{profile.education.institution}</p>
            <p className="text-sm text-muted">{profile.education.period}</p>
          </div>
        </Card>
      </Section>

      <Section id="contact" title="Let's Work Together" intro="Send a message about a project or role. If email delivery is not configured, the form will say so.">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <ul className="stagger grid content-start gap-4" data-avoid-fab>
            {email && (
              <li><Card className="flex items-center gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent"><Mail className="h-5 w-5" aria-hidden /></span>
                <div className="min-w-0"><h3 className="font-semibold">Email</h3><a className="break-all text-sm text-muted underline" href={`mailto:${email}`}>{email}</a></div></Card></li>
            )}
            {phone && (
              <li><Card className="flex items-center gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent"><Phone className="h-5 w-5" aria-hidden /></span>
                <div><h3 className="font-semibold">Phone</h3><a className="text-sm text-muted underline" href={`tel:+91${phone}`}>{phone}</a></div></Card></li>
            )}
            {github && (
              <li><Card className="flex items-center gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent"><GithubIcon className="h-5 w-5" /></span>
                <div className="min-w-0"><h3 className="font-semibold">GitHub</h3><a className="break-all text-sm text-muted underline" href={github} target="_blank" rel="noopener noreferrer">{github.replace("https://", "")}</a></div></Card></li>
            )}
          </ul>
          <Card className="glass" data-avoid-fab><ContactForm /></Card>
        </div>
      </Section>
    </>
  );
}
