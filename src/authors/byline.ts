import { z } from "zod";
import type { AuthorRole } from "@/generated/prisma/client";

// Byline grouping and settings (SPEC.md §6.2). Pure, so the site and tests share it.

export const AUTHOR_ROLES: AuthorRole[] = [
  "AUTHOR", "CO_AUTHOR", "CONTRIBUTOR", "EDITOR", "REVIEWER", "FACT_CHECKER", "PHOTOGRAPHER",
];

export const AUTHOR_ROLE_LABEL: Record<AuthorRole, string> = {
  AUTHOR: "Author",
  CO_AUTHOR: "Co-author",
  CONTRIBUTOR: "Contributor",
  EDITOR: "Editor",
  REVIEWER: "Reviewer",
  FACT_CHECKER: "Fact-checker",
  PHOTOGRAPHER: "Photographer",
};

// Roles that count as writers ("By …", Article.author, the author page's post list).
export const WRITER_ROLES: AuthorRole[] = ["AUTHOR", "CO_AUTHOR", "CONTRIBUTOR"];
export const REVIEW_ROLES: AuthorRole[] = ["REVIEWER", "FACT_CHECKER"];

export type BylineEntry<A> = { role: AuthorRole; order: number; author: A };

export type BylineGroups<A> = {
  writers: A[];
  reviewers: A[];
  factCheckers: A[];
  editors: A[];
  photographers: A[];
};

export function groupByline<A extends { id: string }>(entries: BylineEntry<A>[]): BylineGroups<A> {
  const sorted = [...entries].sort((a, b) => a.order - b.order);
  const pick = (...roles: AuthorRole[]) => {
    const seen = new Set<string>();
    return sorted
      .filter((e) => roles.includes(e.role) && !seen.has(e.author.id) && seen.add(e.author.id))
      .map((e) => e.author);
  };
  return {
    writers: pick(...WRITER_ROLES),
    reviewers: pick("REVIEWER"),
    factCheckers: pick("FACT_CHECKER"),
    editors: pick("EDITOR"),
    photographers: pick("PHOTOGRAPHER"),
  };
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export const bylineSettingsSchema = z.object({
  showAvatars: z.boolean().default(true),
  showReviewer: z.boolean().default(true),
  dateMode: z.enum(["published", "updated", "both"]).default("both"),
  showReadingTime: z.boolean().default(true),
  position: z.enum(["top", "bottom", "both"]).default("top"),
});

export type BylineSettings = z.infer<typeof bylineSettingsSchema>;

export const DEFAULT_BYLINE_SETTINGS: BylineSettings = bylineSettingsSchema.parse({});

export function parseBylineSettings(value: unknown): BylineSettings {
  const parsed = bylineSettingsSchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : DEFAULT_BYLINE_SETTINGS;
}

// Shown only when it adds information: edited at least a day after publishing.
export function showUpdated(publishedAt: Date | null, updatedAt: Date, allowed: boolean): boolean {
  return allowed && !!publishedAt && updatedAt.getTime() - publishedAt.getTime() > 24 * 60 * 60 * 1000;
}
