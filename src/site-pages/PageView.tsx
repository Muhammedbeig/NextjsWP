import type { Metadata } from "next";
import { BlockList } from "@/blocks/BlockList";
import { siteUrl } from "@/lib/url";
import type { PublicPage } from "./queries";

export function PageView({ page, colors }: { page: PublicPage; colors: Record<string, string> }) {
  return (
    <main>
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
      ...(image ? { images: [image.startsWith("/") ? siteUrl(image) : image] } : {}),
    },
  };
}
