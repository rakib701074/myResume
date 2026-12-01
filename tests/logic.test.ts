import { describe, expect, it } from "vitest";
import { validateContact } from "@/lib/contact";
import { fallbackAnswer, buildContext } from "@/lib/assistant";
import { rateLimit } from "@/lib/rateLimit";
import { profile } from "@/content/profile";

describe("validateContact", () => {
  it("accepts valid input", () => {
    expect(validateContact({ name: "Asha", email: "a@b.co", subject: "Hello", message: "A long enough message." })).toEqual({});
  });
  it("rejects bad fields", () => {
    const e = validateContact({ name: "", email: "nope", subject: "x", message: "short" });
    expect(Object.keys(e).sort()).toEqual(["email", "message", "name", "subject"]);
  });
});

describe("assistant fallback", () => {
  it("answers education from verified data", () => {
    expect(fallbackAnswer("Where did you study?").answer).toContain("BR Mirdha College");
  });
  it("admits unknown questions and points to contact", () => {
    const r = fallbackAnswer("What is your salary history at Google?");
    expect(r.answer).toMatch(/do not have verified/i);
    expect(r.links[0].href).toBe("/#contact");
  });
  it("context contains profile facts and flags sample projects", () => {
    const c = buildContext();
    expect(c).toContain(profile.name);
    expect(c).toContain("sample, not real work");
  });
});

describe("rateLimit", () => {
  it("blocks after the limit", () => {
    const k = `t-${Math.random()}`;
    expect([1, 2, 3].map(() => rateLimit(k, 2, 1000))).toEqual([true, true, false]);
  });
});
