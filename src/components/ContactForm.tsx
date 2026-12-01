"use client";

import { useState } from "react";
import type { ContactErrors } from "@/lib/contact";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success" }
  | { kind: "error"; message: string; fields?: ContactErrors };

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "subject", label: "Subject", type: "text", autoComplete: "off" },
] as const;

const inputCls = "mt-1 w-full rounded-lg border border-[color-mix(in_srgb,var(--muted)_55%,transparent)] bg-bg px-3 py-2 text-text";

export function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        form.reset();
        setState({ kind: "success" });
      } else {
        setState({ kind: "error", message: data.error ?? "Please fix the highlighted fields.", fields: data.errors });
      }
    } catch {
      setState({ kind: "error", message: "Network error. Your message was not sent." });
    }
  }

  const errs = state.kind === "error" ? state.fields ?? {} : {};

  return (
    <form onSubmit={onSubmit} noValidate className="stagger grid gap-4" aria-describedby="form-status">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="text-sm font-medium">{f.label}</label>
          <input
            id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required
            aria-invalid={!!errs[f.name]} aria-describedby={errs[f.name] ? `${f.name}-err` : undefined}
            className={inputCls}
          />
          {errs[f.name] && <p id={`${f.name}-err`} className="rise-in mt-1 text-sm text-red-500">{errs[f.name]}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="message" className="text-sm font-medium">Message</label>
        <textarea
          id="message" name="message" rows={5} required
          aria-invalid={!!errs.message} aria-describedby={errs.message ? "message-err" : undefined}
          className={inputCls}
        />
        {errs.message && <p id="message-err" className="rise-in mt-1 text-sm text-red-500">{errs.message}</p>}
      </div>
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button
        type="submit" disabled={state.kind === "sending"}
        className="btn-primary rounded-lg bg-accent px-5 py-2.5 font-medium text-accent-contrast disabled:opacity-60"
      >
        {state.kind === "sending" ? "Sending…" : "Send message"}
      </button>
      <div id="form-status" role="status" aria-live="polite">
        {state.kind === "success" && <p className="rise-in text-green-500">Thanks — your message was sent.</p>}
        {state.kind === "error" && <p className="rise-in text-red-500">{state.message}</p>}
      </div>
      <p className="text-xs text-muted">
        Your details are used only to reply to your message. See the <a className="underline" href="/privacy">privacy notice</a>.
      </p>
    </form>
  );
}
