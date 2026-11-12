import { describe, expect, it } from "vitest";
import { sanitizeRichHtml } from "./sanitize";

describe("sanitizeRichHtml", () => {
  it("removes scripts, handlers, styles and unsafe URLs", () => {
    const out = sanitizeRichHtml(
      '<p onclick="x()" style="color:red">hi<script>alert(1)</script></p><a href="javascript:alert(1)">a</a><img src="data:image/png;base64,xx" onerror="x()">',
    );
    expect(out).toBe('<p>hi</p><a rel="noopener noreferrer">a</a><img loading="lazy" />');
  });

  it("only allows video iframes from the two players", () => {
    expect(sanitizeRichHtml('<iframe src="https://evil.com/embed/x"></iframe>')).toBe("<iframe></iframe>");
    expect(sanitizeRichHtml('<iframe src="https://player.vimeo.com/video/1"></iframe>')).toContain("player.vimeo.com");
  });

  it("keeps allowed classes and drops others", () => {
    expect(sanitizeRichHtml('<span class="tc-primary evil">x</span>')).toBe('<span class="tc-primary">x</span>');
    expect(sanitizeRichHtml('<div class="callout callout-tip hidden">x</div>')).toBe('<div class="callout callout-tip">x</div>');
  });

  it("keeps relative links and anchors", () => {
    expect(sanitizeRichHtml('<a href="/blog/x">a</a><a href="#top">b</a>')).toBe(
      '<a href="/blog/x" rel="noopener noreferrer">a</a><a href="#top" rel="noopener noreferrer">b</a>',
    );
  });
});
