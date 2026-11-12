import { describe, expect, it } from "vitest";
import { articleLd, personLd } from "./structured-data";

const abs = (p: string) => `https://site.test${p}`;
const person = (id: string, extra = {}) => ({ id, slug: id, name: id.toUpperCase(), avatar: null, jobTitle: null, ...extra });

describe("structured data", () => {
  it("builds a Person with socials and expertise", () => {
    expect(
      personLd(
        person("jane", {
          avatar: "/uploads/a.jpg",
          jobTitle: "Editor",
          socials: { x: "https://x.com/jane", email: "jane@site.test", website: "javascript:alert(1)" },
          expertise: ["Coffee"],
        }),
        abs,
      ),
    ).toEqual({
      "@type": "Person",
      name: "JANE",
      url: "https://site.test/author/jane",
      jobTitle: "Editor",
      image: "https://site.test/uploads/a.jpg",
      sameAs: ["https://x.com/jane"],
      knowsAbout: ["Coffee"],
    });
  });

  it("puts writers in author and reviewers in reviewedBy", () => {
    const ld = articleLd(
      {
        title: "T",
        slug: "t",
        excerpt: null,
        coverImage: null,
        publishedAt: new Date("2026-01-01T00:00:00Z"),
        updatedAt: new Date("2026-01-02T00:00:00Z"),
        lastReviewedAt: new Date("2026-01-03T00:00:00Z"),
        authors: [
          { role: "AUTHOR", order: 0, author: person("a") },
          { role: "CO_AUTHOR", order: 1, author: person("b") },
          { role: "REVIEWER", order: 2, author: person("c") },
        ],
      },
      abs,
    );
    expect(ld.author.map((a) => a.name)).toEqual(["A", "B"]);
    expect(ld.reviewedBy?.map((a) => a.name)).toEqual(["C"]);
    expect(ld.lastReviewed).toBe("2026-01-03");
    expect(ld.url).toBe("https://site.test/blog/t");
  });
});
