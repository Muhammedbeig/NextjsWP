import { groupByline, type BylineEntry } from "./byline";
import { parseExpertise, parseSocials, socialHref, SOCIAL_KEYS } from "./profile";

// schema.org JSON-LD (SPEC.md §6.5). Pure; URLs are made absolute by the caller's `abs`.

type PersonSource = {
  id: string;
  slug: string;
  name: string;
  avatar: string | null;
  jobTitle: string | null;
  socials?: unknown;
  expertise?: unknown;
};

export function personLd(author: PersonSource, abs: (path: string) => string) {
  const socials = parseSocials(author.socials);
  const sameAs = SOCIAL_KEYS.filter((k) => k !== "email")
    .map((k) => (socials[k] ? socialHref(k, socials[k]) : null))
    .filter((v): v is string => !!v);
  const knowsAbout = parseExpertise(author.expertise);
  return {
    "@type": "Person",
    name: author.name,
    url: abs(`/author/${author.slug}`),
    ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
    ...(author.avatar ? { image: absImage(author.avatar, abs) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(knowsAbout.length ? { knowsAbout } : {}),
  };
}

const absImage = (src: string, abs: (path: string) => string) => (src.startsWith("/") ? abs(src) : src);

export function articleLd(
  post: {
    title: string;
    slug: string;
    excerpt: string | null;
    coverImage: string | null;
    publishedAt: Date | null;
    updatedAt: Date;
    lastReviewedAt: Date | null;
    authors: BylineEntry<PersonSource>[];
  },
  abs: (path: string) => string,
) {
  const groups = groupByline(post.authors);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    url: abs(`/blog/${post.slug}`),
    mainEntityOfPage: abs(`/blog/${post.slug}`),
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(post.coverImage ? { image: [absImage(post.coverImage, abs)] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}),
    dateModified: post.updatedAt.toISOString(),
    author: groups.writers.map((a) => personLd(a, abs)),
    ...(groups.reviewers.length ? { reviewedBy: groups.reviewers.map((a) => personLd(a, abs)) } : {}),
    ...(post.lastReviewedAt ? { lastReviewed: post.lastReviewedAt.toISOString().slice(0, 10) } : {}),
  };
}
