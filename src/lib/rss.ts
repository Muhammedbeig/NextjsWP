// RSS 2.0, used by the author feeds now and the site feed later (M7).

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!)
    // Strip characters XML 1.0 forbids.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

export type RssItem = { title: string; link: string; description: string; pubDate: Date };

export function rssFeed(feed: { title: string; link: string; self: string; description: string; items: RssItem[] }): string {
  const items = feed.items
    .map(
      (i) =>
        `<item><title>${escapeXml(i.title)}</title><link>${escapeXml(i.link)}</link><guid isPermaLink="true">${escapeXml(i.link)}</guid><description>${escapeXml(i.description)}</description><pubDate>${i.pubDate.toUTCString()}</pubDate></item>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(feed.title)}</title><link>${escapeXml(feed.link)}</link><description>${escapeXml(feed.description)}</description><atom:link href="${escapeXml(feed.self)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
}
