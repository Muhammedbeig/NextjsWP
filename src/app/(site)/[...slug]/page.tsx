import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTheme } from "@/lib/settings";
import { getPublishedPage } from "@/site-pages/queries";
import { pageMetadata, PageView } from "@/site-pages/PageView";

type Props = { params: Promise<{ slug: string[] }> };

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
  const page = await getPublishedPage(await slugOf(params));
  if (!page) notFound();
  return <PageView page={page} colors={(await getTheme()).colors} />;
}
