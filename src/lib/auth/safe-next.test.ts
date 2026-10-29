import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps admin paths", () => {
    expect(safeNext("/admin")).toBe("/admin");
    expect(safeNext("/admin/posts?page=2")).toBe("/admin/posts?page=2");
  });

  it("falls back to /admin for anything else", () => {
    for (const bad of [undefined, null, "", "/", "/blog", "/administrator", "//evil.com/admin", "https://evil.com/admin", "/admin/login", "/\\evil.com"]) {
      expect(safeNext(bad)).toBe("/admin");
    }
  });
});
