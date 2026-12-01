import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/projects/[slug]/page";
import { projects } from "@/content/profile";

describe("sample projects stay out of search", () => {
  it("are excluded from the sitemap", () => {
    const urls = sitemap().map((e) => e.url).join(" ");
    for (const p of projects.filter((x) => x.sample)) expect(urls).not.toContain(p.slug);
    expect(urls).toContain("/resume");
  });
  it("are noindex on their own page", async () => {
    const sample = projects.find((p) => p.sample)!;
    const meta = await generateMetadata({ params: Promise.resolve({ slug: sample.slug }) });
    expect(meta.robots).toEqual({ index: false, follow: true });
  });
});
