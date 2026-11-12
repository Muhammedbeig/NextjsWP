import { describe, expect, it } from "vitest";
import { countWords, renderRichText, withHeadingIds } from "./render";
import { parseVideoUrl } from "./nodes/video-embed";
import type { RichTextDoc } from "./extensions";

const heading = (text: string, level = 2) => ({ type: "heading", attrs: { level }, content: [{ type: "text", text }] });
const para = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });

describe("withHeadingIds", () => {
  it("gives headings unique ids and builds the table of contents", () => {
    const doc: RichTextDoc = { type: "doc", content: [heading("Intro"), para("x"), heading("Intro", 3), heading("Café & Tea")] };
    const { doc: out, toc } = withHeadingIds(doc);
    expect(toc).toEqual([
      { id: "intro", text: "Intro", level: 2 },
      { id: "intro-2", text: "Intro", level: 3 },
      { id: "cafe-tea", text: "Café & Tea", level: 2 },
    ]);
    expect(out.content?.[0]?.attrs?.id).toBe("intro");
    expect(doc.content?.[0]?.attrs?.id).toBeUndefined();
  });
});

describe("countWords", () => {
  it("counts words across blocks without joining them", () => {
    expect(countWords({ type: "doc", content: [para("Hello world"), para("again"), { type: "paragraph" }] })).toBe(3);
  });
});

describe("renderRichText", () => {
  it("renders formatting, links, callouts and videos", () => {
    const { html, readingMinutes } = renderRichText({
      type: "doc",
      content: [
        heading("Title"),
        {
          type: "paragraph",
          content: [
            { type: "text", text: "bold", marks: [{ type: "bold" }] },
            { type: "text", text: " link", marks: [{ type: "link", attrs: { href: "https://example.com" } }] },
            { type: "text", text: " red", marks: [{ type: "tokenColor", attrs: { token: "danger" } }] },
          ],
        },
        { type: "callout", attrs: { variant: "tip" }, content: [para("Note")] },
        { type: "videoEmbed", attrs: { provider: "youtube", videoId: "dQw4w9WgXcQ" } },
      ],
    });
    expect(html).toContain('<h2 id="title">Title</h2>');
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain('<a rel="noopener noreferrer" href="https://example.com">');
    expect(html).toContain('class="tc-danger"');
    expect(html).toContain('class="callout callout-tip"');
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"');
    expect(readingMinutes).toBe(1);
  });

  it("drops unsafe links and returns empty html for unknown nodes", () => {
    const unsafe = renderRichText({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }],
    });
    expect(unsafe.html).not.toContain("javascript:");
    expect(renderRichText({ type: "doc", content: [{ type: "script" }] }).html).toBe("");
    expect(renderRichText("not a doc").html).toBe("<p></p>");
  });
});

describe("parseVideoUrl", () => {
  it("accepts YouTube and Vimeo links", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ" });
    expect(parseVideoUrl("https://youtu.be/dQw4w9WgXcQ")).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ" });
    expect(parseVideoUrl("https://youtube.com/shorts/dQw4w9WgXcQ")).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ" });
    expect(parseVideoUrl("https://vimeo.com/76979871")).toEqual({ provider: "vimeo", id: "76979871" });
    expect(parseVideoUrl("https://player.vimeo.com/video/76979871")).toEqual({ provider: "vimeo", id: "76979871" });
  });

  it("rejects anything else", () => {
    for (const bad of ["https://evil.com/watch?v=dQw4w9WgXcQ", "https://youtube.com/watch?v=short", "not a url", "javascript:alert(1)"]) {
      expect(parseVideoUrl(bad)).toBeNull();
    }
  });
});
