import { describe, expect, it } from "vitest";
import { rssFeed } from "./rss";

describe("rssFeed", () => {
  it("escapes text and formats dates", () => {
    const xml = rssFeed({
      title: "Tom & Jerry <3",
      link: "https://site.test/author/t",
      self: "https://site.test/author/t/rss.xml",
      description: "x",
      items: [{ title: 'A "quote"', link: "https://site.test/blog/a?x=1&y=2", description: "</description>", pubDate: new Date("2026-01-01T00:00:00Z") }],
    });
    expect(xml).toContain("<title>Tom &amp; Jerry &lt;3</title>");
    expect(xml).toContain("<title>A &quot;quote&quot;</title>");
    expect(xml).toContain("a?x=1&amp;y=2");
    expect(xml).toContain("&lt;/description&gt;");
    expect(xml).toContain("<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>");
  });
});
