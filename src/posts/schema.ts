import { z } from "zod";
import { AUTHOR_ROLES } from "@/authors/byline";

// What the post editor sends to the server. Dates are ISO strings or null.

const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(\/(?![/\\])|https?:\/\/)/i.test(v), "Use an uploaded image or an https:// link");

const isoDate = z.iso.datetime().nullable();

export const postFormSchema = z.object({
  title: z.string().trim().max(200),
  slug: z.string().trim().max(100),
  excerpt: z.string().trim().max(500),
  content: z
    .looseObject({ type: z.literal("doc") })
    .refine((doc) => JSON.stringify(doc).length < 2_000_000, "This post is too long to save"),
  coverImage: imageUrl,
  publishedAt: isoDate,
  lastReviewedAt: isoDate,
  showUpdatedAt: z.boolean(),
  showToc: z.boolean(),
  authors: z
    .array(z.object({ authorId: z.string().min(1).max(40), role: z.enum(AUTHOR_ROLES as [string, ...string[]]) }))
    .max(20),
  categoryIds: z.array(z.string().min(1).max(40)).max(20),
  tags: z.array(z.string().trim().min(1).max(40)).max(30),
  seo: z.object({
    title: z.string().trim().max(120),
    description: z.string().trim().max(300),
    ogImage: imageUrl,
    noindex: z.boolean(),
  }),
});

export type PostForm = z.infer<typeof postFormSchema>;

export const SAVE_INTENTS = ["save", "publish", "review", "draft", "archive"] as const;
export type SaveIntent = (typeof SAVE_INTENTS)[number];

export type PostSeo = PostForm["seo"];

export function parseSeo(value: unknown): PostSeo {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const str = (x: unknown) => (typeof x === "string" ? x : "");
  return { title: str(v.title), description: str(v.description), ogImage: str(v.ogImage), noindex: v.noindex === true };
}
