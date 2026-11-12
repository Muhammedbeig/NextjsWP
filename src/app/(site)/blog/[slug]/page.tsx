import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getBylineSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/url";
import { getPublicPost } from "@/posts/queries";
import { PostView } from "@/posts/PostView";
import { parseSeo } from "@/posts/schema";

// Rendered on first visit, then cached; saving a live post revalidates it.
export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

const loadPost = cache(getPublicPost);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return {};
  const seo = parseSeo(post.seo);
  const image = seo.ogImage || post.coverImage;
  return {
    title: seo.title || post.title,
    description: seo.description || post.excerpt || undefined,
    alternates: { canonical: siteUrl(`/blog/${post.slug}`) },
    robots: seo.noindex ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: seo.title || post.title,
      description: seo.description || post.excerpt || undefined,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      ...(image ? { images: [image.startsWith("/") ? siteUrl(image) : image] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await loadPost((await params).slug);
  if (!post) notFound();
  return <PostView post={post} settings={await getBylineSettings()} />;
}
