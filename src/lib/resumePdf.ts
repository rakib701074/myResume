import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { profile, projects, publicExperience, skillCategories } from "@/content/profile";

const MARGIN = 50;
const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const WIDTH = PAGE_W - MARGIN * 2;

// Standard PDF fonts only encode WinAnsi; replace anything else (e.g. en dash is OK, arrows are not).
const clean = (s: string) => s.replace(/→/g, "->").replace(/[^\x20-\x7E–—• -ÿ]/g, "?");

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of clean(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Builds an ATS-friendly, single-column A4 PDF with real (selectable) text and link annotations. */
export async function buildResumePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${profile.name} - Resume`);
  doc.setAuthor(profile.name);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;

  const ensure = (h: number) => {
    if (y - h < MARGIN) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN;
    }
  };

  const text = (t: string, opts: { size?: number; font?: PDFFont; indent?: number; gap?: number } = {}) => {
    const { size = 10, font = regular, indent = 0, gap = 3 } = opts;
    for (const l of wrap(t, font, size, WIDTH - indent)) {
      ensure(size + gap);
      y -= size;
      page.drawText(l, { x: MARGIN + indent, y, size, font, color: rgb(0, 0, 0) });
      y -= gap;
    }
  };

  const heading = (t: string) => {
    ensure(30);
    y -= 10;
    text(t.toUpperCase(), { size: 11, font: bold, gap: 2 });
    page.drawLine({ start: { x: MARGIN, y: y + 1 }, end: { x: MARGIN + WIDTH, y: y + 1 }, thickness: 0.6, color: rgb(0.5, 0.5, 0.5) });
    y -= 4;
  };

  const link = (x: number, yy: number, w: number, h: number, uri: string) => {
    const annot = doc.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x, yy, x + w, yy + h],
      Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(uri) },
    });
    const ref = doc.context.register(annot);
    const existing = page.node.lookup(PDFName.of("Annots"));
    if (existing && "push" in existing) (existing as unknown as { push: (r: unknown) => void }).push(ref);
    else page.node.set(PDFName.of("Annots"), doc.context.obj([ref]));
  };

  // Header
  text(profile.name, { size: 22, font: bold, gap: 4 });
  text(profile.title, { size: 11, font: bold });
  text(`${profile.location} | ${profile.company.role}, ${profile.company.name}`, { size: 10 });

  // Contact line with clickable links
  const { email, phone, github } = profile.contact;
  const parts: { label: string; uri?: string }[] = [];
  if (email) parts.push({ label: email, uri: `mailto:${email}` });
  if (phone) parts.push({ label: phone, uri: `tel:+91${phone}` });
  if (github) parts.push({ label: github.replace("https://", ""), uri: github });
  ensure(14);
  y -= 10;
  let x = MARGIN;
  parts.forEach((p, i) => {
    const sep = i < parts.length - 1 ? "  |  " : "";
    page.drawText(clean(p.label), { x, y, size: 10, font: regular, color: rgb(0.05, 0.1, 0.6) });
    const w = regular.widthOfTextAtSize(clean(p.label), 10);
    if (p.uri) link(x, y - 2, w, 12, p.uri);
    x += w;
    if (sep) {
      page.drawText(sep, { x, y, size: 10, font: regular, color: rgb(0, 0, 0) });
      x += regular.widthOfTextAtSize(sep, 10);
    }
  });
  y -= 6;

  heading("Professional Summary");
  text(profile.summary);

  heading("Technical Skills");
  for (const c of skillCategories) text(`${c.name}: ${c.skills.join(", ")}`);

  if (publicExperience.length > 0) {
    heading("Experience");
    for (const e of publicExperience) {
      text(`${e.role} - ${e.employer} (${e.dates})`, { font: bold });
      for (const r of e.responsibilities) text(`• ${r}`, { indent: 10 });
    }
  }

  heading("Founder / Owner");
  text(`${profile.company.role}, ${profile.company.name}`, { font: bold });
  text(profile.company.description, { indent: 10 });

  heading("Projects");
  for (const p of projects) {
    text(p.name + (p.sample ? " (sample project)" : ""), { font: bold });
    text(p.summary, { indent: 10 });
  }

  heading("Education");
  text(`${profile.education.degree}, ${profile.education.institution}, ${profile.education.period}`);

  return doc.save();
}
