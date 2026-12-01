import type { Metadata } from "next";
import { profile, projects, publicExperience, skillCategories } from "@/content/profile";
import { PrintButton } from "@/components/PrintButton";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Resume",
  description: `Online resume of ${profile.name}, ${profile.title}.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  const { email, phone, github, linkedin } = profile.contact;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-12">
      <div className="no-print rise-in mb-4 flex flex-wrap items-center gap-3">
        <a href="/resume.pdf" download className="btn-primary inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-medium text-accent-contrast">
          Download PDF
        </a>
        <PrintButton />
        <p className="text-sm text-muted">PDF has selectable text and working links.</p>
      </div>

      <article className="resume rise-in rounded-2xl border border-border bg-surface p-8" style={{ "--d": "120ms" } as React.CSSProperties}>
        <Reveal><header>
          <h1 className="text-3xl font-bold">{profile.name}</h1>
          <p className="mt-1 font-medium">{profile.title}</p>
          <p className="text-sm text-muted">{profile.location} · {profile.company.role}, {profile.company.name}</p>
          <p className="flex flex-wrap gap-x-3 text-sm text-muted">
            {email && <a className="underline" href={`mailto:${email}`}>{email}</a>}
            {phone && <a className="underline" href={`tel:+91${phone}`}>{phone}</a>}
            {github && <a className="underline" href={github}>{github.replace("https://", "")}</a>}
            {linkedin && <a className="underline" href={linkedin}>LinkedIn</a>}
          </p>
        </header></Reveal>

        <Reveal className="mt-6"><section>
          <h2 className="border-b border-border pb-1 text-lg font-semibold">Professional Summary</h2>
          <p className="mt-2 text-sm">{profile.summary}</p>
        </section></Reveal>

        <Reveal className="mt-6"><section>
          <h2 className="border-b border-border pb-1 text-lg font-semibold">Technical Skills</h2>
          <dl className="stagger mt-2 space-y-1 text-sm">
            {skillCategories.map((c) => (
              <div key={c.name}>
                <dt className="inline font-medium">{c.name}: </dt>
                <dd className="inline">{c.skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section></Reveal>

        {publicExperience.length > 0 && (
          <Reveal className="mt-6"><section>
            <h2 className="border-b border-border pb-1 text-lg font-semibold">Experience</h2>
            {publicExperience.map((e, i) => (
              <div key={i} className="mt-2 text-sm">
                <p className="font-medium">{e.role} — {e.employer} ({e.dates})</p>
                <ul className="list-disc pl-5">{e.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            ))}
          </section></Reveal>
        )}

        <Reveal className="mt-6"><section>
          <h2 className="border-b border-border pb-1 text-lg font-semibold">Founder / Owner</h2>
          <p className="mt-2 text-sm"><span className="font-medium">{profile.company.role}, {profile.company.name}</span> — {profile.company.description}</p>
        </section></Reveal>

        <Reveal className="mt-6"><section>
          <h2 className="border-b border-border pb-1 text-lg font-semibold">Featured Projects</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {projects.map((p) => <li key={p.slug}><span className="font-medium">{p.name}</span> — {p.summary}</li>)}
          </ul>
        </section></Reveal>

        <Reveal className="mt-6"><section>
          <h2 className="border-b border-border pb-1 text-lg font-semibold">Education</h2>
          <p className="mt-2 text-sm">
            <span className="font-medium">{profile.education.degree}</span>, {profile.education.institution}, {profile.education.period}
          </p>
        </section></Reveal>
      </article>
    </div>
  );
}
