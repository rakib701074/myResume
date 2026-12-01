export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Pure so it can be unit-tested. Indexing needs the production flag AND a real https domain. */
export function computeIndexable(env: string | undefined, url: string): boolean {
  if (env !== "production") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname !== "localhost" && !u.hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

export const isProduction = computeIndexable(process.env.NEXT_PUBLIC_APP_ENV, siteUrl);
