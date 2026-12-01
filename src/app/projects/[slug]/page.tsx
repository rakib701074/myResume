import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/profile";
import { Badge } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    // Sample/demonstration pages are placeholders; keep them out of search until replaced with real work.
    ...(p.sample ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <article className="rise-in mx-auto max-w-3xl px-4 pt-16">
      <Reveal className="stagger">
      <Link href="/#projects" className="inline-block text-sm text-muted hover:text-text">← All projects</Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{p.name}</h1>
      {p.sample && <p className="mt-2 text-sm text-accent">Sample / demonstration — not real client work.</p>}
      <p className="mt-4 text-muted">{p.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <Badge key={s}>{s}</Badge>)}</ul>
      </Reveal>

      {[
        ["Problem", p.problem],
        ["Solution", p.solution],
        ["Architecture", p.architecture],
        ["Technical challenges", p.challenges],
      ].map(([h, t]) => (
        <Reveal key={h} className="mt-8">
          <section>
            <h2 className="heading-reveal text-xl font-semibold">{h}</h2>
            <p className="t-slide mt-2 text-muted">{t}</p>
          </section>
        </Reveal>
      ))}

      <Reveal className="mt-8">
        <section>
          <h2 className="heading-reveal text-xl font-semibold">Key features</h2>
          <ul className="stagger mt-2 list-disc space-y-1 pl-5 text-muted">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      </Reveal>

      <Reveal className="mt-8">
      <section>
        <h2 className="heading-reveal text-xl font-semibold">Links</h2>
        <p className="mt-2 text-muted">
          {p.github || p.demo ? (
            <>
              {p.github && <a className="mr-4 underline" href={p.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
              {p.demo && <a className="underline" href={p.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}
            </>
          ) : "GitHub and live demo links will be added when available."}
        </p>
        {p.results && <p className="mt-2 text-muted">Results: {p.results}</p>}
      </section>
      </Reveal>
    </article>
  );
}
