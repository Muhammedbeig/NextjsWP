import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { resolveUpload } = await import("./storage");

describe("resolveUpload", () => {
  it("resolves normal upload paths inside the upload folder", () => {
    expect(resolveUpload(["2026-11", "abc-123.webp"])).toBe(path.resolve("uploads", "2026-11", "abc-123.webp"));
  });

  it("refuses traversal and odd names", () => {
    for (const bad of [[], [".."], ["..", "etc"], ["2026-11", "..", "x.png"], [".env"], ["a/b"], ["a\\b"], ["%2e%2e"]]) {
      expect(resolveUpload(bad)).toBeNull();
    }
  });
});
