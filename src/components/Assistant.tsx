"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, X } from "lucide-react";
import type { AssistantReply } from "@/lib/assistant";

type Msg = { role: "user" | "bot"; text: string; links?: AssistantReply["links"]; source?: AssistantReply["source"] };

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [avoid, setAvoid] = useState(false);
  const pathname = usePathname();

  // Fade the closed button away while it would sit on top of controls marked data-avoid-fab
  // (contact cards, form). It stays in the DOM and reappears on keyboard focus.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    let io: IntersectionObserver | undefined;
    const overlapping = new Set<Element>();
    const connect = () => {
      io?.disconnect();
      overlapping.clear();
      setAvoid(false);
      const zoneW = 128;
      const zoneH = 96;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) overlapping.add(e.target);
            else overlapping.delete(e.target);
          }
          setAvoid(overlapping.size > 0);
        },
        { rootMargin: `-${Math.max(0, window.innerHeight - zoneH)}px 0px 0px -${Math.max(0, window.innerWidth - zoneW)}px` },
      );
      document.querySelectorAll("[data-avoid-fab]").forEach((el) => io!.observe(el));
    };
    connect();
    window.addEventListener("resize", connect);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", connect);
    };
  }, [pathname]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "bot", text: "Hi! Ask about skills, services, education or projects." },
  ]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setMsgs((m) => [...m, { role: "bot", text: data.answer, links: data.links, source: data.source }]);
    } catch (err) {
      setMsgs((m) => [...m, { role: "bot", text: err instanceof Error && err.message !== "Request failed" ? err.message : "The assistant is unavailable right now. Please use the contact form.", links: [{ label: "Contact", href: "/#contact" }] }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      id="assistant-root"
      data-avoiding={avoid && !open ? "true" : undefined}
      style={{ right: "max(1rem, env(safe-area-inset-right))", bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      className="fixed z-50 transition-opacity duration-200 data-[avoiding=true]:pointer-events-none data-[avoiding=true]:opacity-0 data-[avoiding=true]:focus-within:pointer-events-auto data-[avoiding=true]:focus-within:opacity-100"
    >
      {open ? (
        <section aria-label="Portfolio assistant" className="rise-in flex h-[26rem] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-2xl border border-border bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Portfolio assistant</h2>
            <button onClick={() => setOpen(false)} aria-label="Close assistant"><X className="h-4 w-4" aria-hidden /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`rise-in ${m.role === "user" ? "text-right" : ""}`}>
                <p className={`inline-block max-w-[90%] rounded-xl px-3 py-2 text-left ${m.role === "user" ? "bg-accent text-accent-contrast" : "bg-bg"}`}>{m.text}</p>
                {m.links && (
                  <p className="mt-1 flex flex-wrap gap-2 text-xs">
                    {m.links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-accent underline">{l.label}</Link>)}
                  </p>
                )}
                {m.source === "fallback" && <p className="mt-1 text-xs text-muted">Automated answer from portfolio data (AI not connected).</p>}
              </div>
            ))}
            {loading && <p className="text-muted">Thinking…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
            <label htmlFor="assistant-q" className="sr-only">Your question</label>
            <input id="assistant-q" value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask a question…" className="min-w-0 flex-1 rounded-lg border border-[color-mix(in_srgb,var(--muted)_55%,transparent)] bg-bg px-3 py-2 text-sm" />
            <button disabled={loading} className="rounded-lg bg-accent px-3 text-sm font-medium text-accent-contrast disabled:opacity-60">Ask</button>
          </form>
        </section>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Ask: open portfolio assistant" className="flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-medium text-accent-contrast shadow-lg sm:h-auto sm:w-auto sm:px-4 sm:py-3">
          <Bot className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden /> <span className="sr-only sm:not-sr-only">Ask</span>
        </button>
      )}
    </div>
  );
}
