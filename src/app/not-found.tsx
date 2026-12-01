import Link from "next/link";
import { Reveal } from "@/components/Reveal";

export default function NotFound() {
  return (
    <div className="rise-in mx-auto max-w-xl px-4 pt-24 text-center">
      <Reveal className="stagger">
        <h1 className="text-5xl font-bold">404</h1>
        <p className="mt-3 text-muted">This page could not be found.</p>
        <Link href="/" className="btn-primary mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 font-medium text-accent-contrast">Back to home</Link>
      </Reveal>
    </div>
  );
}
