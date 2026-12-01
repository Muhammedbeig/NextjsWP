import type { Metadata } from "next";
import Link from "next/link";
import { BlockList } from "@/blocks/BlockList";
import { CONTAINER } from "@/blocks/Section";
import { jsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/url";
import { pageGraph } from "@/seo/graph";
import type { SiteConfig } from "@/site-parts/schema";
import type { Crumb } from "./breadcrumbs";
import type { PublicPage } from "./queries";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

function primaryImage(page: PublicPage): { src: string; alt: string; width?: number; height?: number } | null {
  if (page.seo.ogImage) return { src: page.seo.ogImage, alt: page.seo.title || page.title };
  for (const b of page.blocks) {
    if (b.type === "productGrid") {
      const first = b.items.find((i) => i.image?.src);
      if (first?.image) return { src: first.image.src, alt: first.image.alt || first.name, width: first.image.width, height: first.image.height };
    }
  }
  return null;
}

export function PageView({
  page,
  colors,
  site,
  isHome,
  breadcrumbs,
  blurFill = false,
}: {
  page: PublicPage;
  colors: Record<string, string>;
  site: SiteConfig;
  isHome: boolean;
  breadcrumbs?: Crumb[];
  blurFill?: boolean;
}) {
  const { graph, custom } = pageGraph({ page, site, isHome, url: siteUrl, breadcrumbs });
  return (
    <main>
      <JsonLd data={graph} />
      {custom.map((c, i) => (
        <JsonLd key={i} data={c} />
      ))}
      {!isHome && breadcrumbs && breadcrumbs.length > 1 && (
        <nav aria-label="Breadcrumb" className="border-b border-line/60 bg-surface-low/60">
          <ol className={`${CONTAINER} flex flex-wrap items-center gap-1.5 py-2.5 text-xs text-muted`}>
            {breadcrumbs.map((c, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li key={c.href} className="inline-flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden className="opacity-50">›</span>}
                  {last ? (
                    <span aria-current="page" className="font-medium text-fg">
                      {c.label}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-primary hover:underline">
                      {c.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <BlockList blocks={page.blocks} colors={colors} blurFill={blurFill} />
    </main>
  );
}

export function pageMetadata(page: PublicPage, path: string): Metadata {
  const title = page.seo.title || page.title;
  const img = primaryImage(page);
  const absImg = img ? (img.src.startsWith("/") ? siteUrl(img.src) : img.src) : undefined;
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
      ...(absImg ? { images: [{ url: absImg, alt: img?.alt || title, ...(img?.width && img?.height ? { width: img.width, height: img.height } : {}) }] } : {}),
    },
    ...(absImg ? { twitter: { card: "summary_large_image", title, description: page.seo.description, images: [absImg] } } : {}),
  };
}
