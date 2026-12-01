import { describe, expect, it } from "vitest";
import { computeIndexable } from "@/lib/site";

describe("computeIndexable", () => {
  it("is false outside production", () => {
    expect(computeIndexable(undefined, "https://example.com")).toBe(false);
    expect(computeIndexable("development", "https://example.com")).toBe(false);
    expect(computeIndexable("staging", "https://example.com")).toBe(false);
  });
  it("is false for production with localhost, http or preview hosts", () => {
    expect(computeIndexable("production", "http://localhost:3000")).toBe(false);
    expect(computeIndexable("production", "http://example.com")).toBe(false);
    expect(computeIndexable("production", "https://x-git-branch.vercel.app")).toBe(false);
    expect(computeIndexable("production", "not a url")).toBe(false);
  });
  it("is true only for production on a real https domain", () => {
    expect(computeIndexable("production", "https://example.com")).toBe(true);
  });
});
