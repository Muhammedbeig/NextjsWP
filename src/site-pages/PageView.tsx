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

export function PageView({
  page,
  colors,
  site,
  isHome,
  breadcrumbs,
}: {
  page: PublicPage;
  colors: Record<string, string>;
  site: SiteConfig;
  isHome: boolean;
  breadcrumbs?: Crumb[];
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
