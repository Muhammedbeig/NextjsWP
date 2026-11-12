import { z } from "zod";
import { isSafeUrl } from "@/lib/url";

// Author profile JSON fields (SPEC.md §6.1).

export const SOCIAL_KEYS = ["website", "x", "linkedin", "instagram", "youtube", "github", "email"] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];
export type Socials = Partial<Record<SocialKey, string>>;

export const SOCIAL_LABEL: Record<SocialKey, string> = {
  website: "Website",
  x: "X",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  github: "GitHub",
  email: "Email",
};

export function parseExpertise(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "") : [];
}

export function parseSocials(value: unknown): Socials {
  if (!value || typeof value !== "object") return {};
  const out: Socials = {};
  for (const key of SOCIAL_KEYS) {
    const v = (value as Record<string, unknown>)[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim();
  }
  return out;
}

// The href for a social value: email becomes mailto:, everything else must be an http(s) URL.
export function socialHref(key: SocialKey, value: string): string | null {
  if (key === "email") return /^[^\s@]+@[^\s@]+$/.test(value) ? `mailto:${value}` : null;
  return /^https?:\/\//i.test(value) && isSafeUrl(value) ? value : null;
}

const socialValue = z.string().trim().max(300);

export const socialsSchema = z
  .object(Object.fromEntries(SOCIAL_KEYS.map((k) => [k, socialValue.optional()])) as Record<SocialKey, z.ZodOptional<typeof socialValue>>)
  .superRefine((socials, ctx) => {
    for (const key of SOCIAL_KEYS) {
      const v = socials[key];
      if (v && !socialHref(key, v)) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: key === "email" ? "Enter a valid email address" : "Enter a full link starting with https://",
        });
      }
    }
  });
