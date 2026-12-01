import { NextResponse } from "next/server";
import { validateContact, type ContactInput } from "@/lib/contact";
import { clientKey, rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientKey(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please try again later." }, { status: 429 });
  }

  let body: Partial<ContactInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend success without sending.
  if (body.website) return NextResponse.json({ ok: true });

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return NextResponse.json(
      { ok: false, error: "Contact form is not configured yet. Your message was NOT sent." },
      { status: 503 },
    );
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: body.email?.trim(),
        subject: `[Portfolio] ${body.subject?.trim()}`,
        text: `From: ${body.name?.trim()} <${body.email?.trim()}>\n\n${body.message?.trim()}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`provider ${res.status}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("contact delivery failed", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false, error: "Could not send your message. Please try again later." }, { status: 502 });
  }
}
