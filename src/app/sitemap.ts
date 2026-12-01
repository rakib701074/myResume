import type { MetadataRoute } from "next";
import { projects } from "@/content/profile";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/resume", "/privacy", ...projects.filter((p) => !p.sample).map((p) => `/projects/${p.slug}`)];
  return paths.map((p) => ({ url: `${siteUrl}${p}` }));
}
