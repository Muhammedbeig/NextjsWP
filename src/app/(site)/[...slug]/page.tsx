import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getSiteConfig, getTheme } from "@/lib/settings";
import { usesBlurFill } from "@/theme/css";
import { pageBreadcrumbs } from "@/site-pages/breadcrumbs";
import { getPublishedPage } from "@/site-pages/queries";
import { pageMetadata, PageView } from "@/site-pages/PageView";

type Props = { params: Promise<{ slug: string[] }> };

// Rendered on first visit, then cached; admin saves clear it, and it refreshes at most every 5 minutes.
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

const slugOf = async (params: Props["params"]) => {
  try {
    return (await params).slug.map(decodeURIComponent).join("/").toLowerCase();
  } catch {
    return ""; // malformed %-escape: no such page
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = await slugOf(params);
  const page = await getPublishedPage(slug);
  return page ? pageMetadata(page, `/${slug}`) : {};
}

export default async function SitePage({ params }: Props) {
  const slug = await slugOf(params);
  const page = await getPublishedPage(slug);
  if (!page) {
    const stripped = slug
      .split("-")
      .filter((part) => part !== "starbucks")
      .join("-");
    if (stripped && stripped !== slug && (await getPublishedPage(stripped))) {
      permanentRedirect(`/${stripped}`);
    }
    notFound();
  }
  const site = await getSiteConfig();
  // The homepage's page is canonical at "/"; its own slug is not a second copy.
  if (site.homepage === page.slug) permanentRedirect("/");
  const [theme, breadcrumbs] = await Promise.all([getTheme(), pageBreadcrumbs(page.slug, page.title)]);
  return <PageView page={page} colors={theme.colors} blurFill={usesBlurFill(theme)} site={site} isHome={false} breadcrumbs={breadcrumbs} />;
}
