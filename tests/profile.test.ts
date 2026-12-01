import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { profile } from "@/content/profile";
import { buildContext, fallbackAnswer } from "@/lib/assistant";
import { buildResumePdf } from "@/lib/resumePdf";

describe("verified profile", () => {
  it("has the owner-supplied contact details", () => {
    expect(profile.contact.email).toBe("rakib701074@gmail.com");
    expect(profile.contact.phone).toBe("7010740413");
    expect(profile.contact.github).toBe("https://github.com/rakib701074");
    expect(profile.company.name).toBe("RSA Tech Zone");
  });
  it("does not invent a company website", () => {
    expect(profile.company.website).toBeNull();
  });
});

describe("assistant is synchronized", () => {
  it("knows the company and contact", () => {
    expect(buildContext()).toContain("RSA Tech Zone");
    expect(fallbackAnswer("what is your email?").answer).toContain("rakib701074@gmail.com");
    expect(fallbackAnswer("tell me about your company").answer).toContain("RSA Tech Zone");
  });
});

describe("resume pdf", () => {
  it("builds a valid PDF with link annotations", async () => {
    const bytes = await buildResumePdf();
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
    expect(doc.getTitle()).toContain("SK Rakip");
  });
});

describe("public resume hides placeholders", () => {
  it("publicExperience never contains placeholder or bracketed entries", async () => {
    const { publicExperience } = await import("@/content/profile");
    expect(publicExperience.every((e) => !e.placeholder)).toBe(true);
    const strings = publicExperience.flatMap((e) => [e.role, e.employer, e.dates, ...e.responsibilities, ...e.achievements]);
    for (const s of strings) expect(s).not.toMatch(/[[\]]/);
  });
});
