import type { Metadata } from "next";
import { BlockList } from "@/blocks/BlockList";
import { jsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/url";
import { pageGraph } from "@/seo/graph";
import type { SiteConfig } from "@/site-parts/schema";
import type { PublicPage } from "./queries";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export function PageView({ page, colors, site, isHome }: { page: PublicPage; colors: Record<string, string>; site: SiteConfig; isHome: boolean }) {
  const { graph, custom } = pageGraph({ page, site, isHome, url: siteUrl });
  return (
    <main>
      <JsonLd data={graph} />
      {custom.map((c, i) => (
        <JsonLd key={i} data={c} />
      ))}
      <BlockList blocks={page.blocks} colors={colors} />
    </main>
  );
}

export function pageMetadata(page: PublicPage, path: string): Metadata {
  const title = page.seo.title || page.title;
  const image = page.seo.ogImage;
  return {
    title: { absolute: title },
    description: page.seo.description,
    alternates: { canonical: siteUrl(path) },
    robots: page.seo.noindex ? { index: false } : undefined,
    openGraph: {
      type: "website",
      title,
      description: page.seo.description,
      url: siteUrl(path),
      ...(image ? { images: [image.startsWith("/") ? siteUrl(image) : image] } : {}),
    },
  };
}
