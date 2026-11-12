import { describe, expect, it } from "vitest";
import { groupByline, joinNames, parseBylineSettings, DEFAULT_BYLINE_SETTINGS, showUpdated } from "./byline";

const a = (id: string) => ({ id, name: id.toUpperCase() });

describe("groupByline", () => {
  it("groups by role in byline order without duplicates", () => {
    const groups = groupByline([
      { role: "CO_AUTHOR", order: 1, author: a("b") },
      { role: "REVIEWER", order: 2, author: a("c") },
      { role: "AUTHOR", order: 0, author: a("a") },
      { role: "CONTRIBUTOR", order: 3, author: a("a") },
      { role: "FACT_CHECKER", order: 4, author: a("d") },
    ]);
    expect(groups.writers.map((x) => x.id)).toEqual(["a", "b"]);
    expect(groups.reviewers.map((x) => x.id)).toEqual(["c"]);
    expect(groups.factCheckers.map((x) => x.id)).toEqual(["d"]);
    expect(groups.editors).toEqual([]);
  });
});

describe("joinNames", () => {
  it("joins like a sentence", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Jane"])).toBe("Jane");
    expect(joinNames(["Jane", "Sam"])).toBe("Jane and Sam");
    expect(joinNames(["Jane", "Sam", "Ali"])).toBe("Jane, Sam and Ali");
  });
});

describe("byline settings", () => {
  it("fills defaults and ignores invalid stored values", () => {
    expect(parseBylineSettings(undefined)).toEqual(DEFAULT_BYLINE_SETTINGS);
    expect(parseBylineSettings({ position: "bottom" }).position).toBe("bottom");
    expect(parseBylineSettings({ position: "sideways" })).toEqual(DEFAULT_BYLINE_SETTINGS);
  });

  it("shows the updated date only after a real edit", () => {
    const published = new Date("2026-01-01T00:00:00Z");
    expect(showUpdated(published, new Date("2026-01-01T05:00:00Z"), true)).toBe(false);
    expect(showUpdated(published, new Date("2026-01-03T00:00:00Z"), true)).toBe(true);
    expect(showUpdated(published, new Date("2026-01-03T00:00:00Z"), false)).toBe(false);
  });
});
