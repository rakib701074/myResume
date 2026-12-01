import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Assistant } from "@/components/Assistant";
import { profile } from "@/content/profile";
import { isProduction, siteUrl } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const description = `${profile.name} — ${profile.title}. ${profile.experienceYears} years of experience, based in ${profile.location}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.name} | ${profile.shortTitle}`, template: `%s | ${profile.name}` },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: profile.name, title: `${profile.name} | ${profile.shortTitle}`, description, url: siteUrl },
  twitter: { card: "summary", title: `${profile.name} | ${profile.shortTitle}`, description },
  // Only the real production deployment is indexable.
  robots: isProduction ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [{ color: "#070a1c" }],
  viewportFit: "cover",
};

const themeScript = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme")||"dark";document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","dark")}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.shortTitle,
      url: siteUrl,
      address: { "@type": "PostalAddress", addressLocality: "Nagaur", addressRegion: "Rajasthan", addressCountry: "IN" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "BR Mirdha College" },
      email: profile.contact.email ? `mailto:${profile.contact.email}` : undefined,
      worksFor: {
        "@type": "Organization",
        name: profile.company.name,
        url: profile.company.website ?? undefined,
        founder: { "@type": "Person", name: profile.name },
      },
      sameAs: [profile.contact.github, profile.contact.linkedin].filter(Boolean),
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: `${profile.name} Portfolio`, url: siteUrl },
  ];

  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-screen antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-contrast">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Assistant />
      </body>
    </html>
  );
}
