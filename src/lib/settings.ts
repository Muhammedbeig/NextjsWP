import "server-only";
import { cache } from "react";
import { parseBylineSettings, type BylineSettings } from "@/authors/byline";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { DEFAULT_SITE } from "@/site-parts/defaults";
import { parseMenuItems, type Menus } from "@/site-parts/menus";
import { siteSchema, type SiteConfig } from "@/site-parts/schema";
import { DEFAULT_THEME } from "@/theme/defaults";
import { themeSchema, type Theme } from "@/theme/schema";

async function readSetting(key: string): Promise<unknown> {
  return (await db.setting.findUnique({ where: { key } }))?.value;
}

async function writeSetting(key: string, value: unknown): Promise<void> {
  const json = value as Prisma.InputJsonValue;
  await db.setting.upsert({ where: { key }, update: { value: json }, create: { key, value: json } });
}

export async function getBylineSettings(): Promise<BylineSettings> {
  return parseBylineSettings(await readSetting("byline"));
}

export async function saveBylineSettings(value: BylineSettings): Promise<void> {
  await writeSetting("byline", value);
}

// A stored value that no longer validates falls back to the default instead of breaking the site.
export const getTheme = cache(async (): Promise<Theme> => {
  const parsed = themeSchema.safeParse(await readSetting("theme"));
  return parsed.success ? parsed.data : DEFAULT_THEME;
});

export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const parsed = siteSchema.safeParse(await readSetting("site"));
  return parsed.success ? parsed.data : DEFAULT_SITE;
});

export async function saveTheme(theme: Theme): Promise<void> {
  await writeSetting("theme", theme);
}

export async function saveSiteConfig(site: SiteConfig): Promise<void> {
  await writeSetting("site", site);
}

// Icons used by published pages, kept by whoever publishes pages, so the icon font can be subset site-wide.
export const getPageIcons = cache(async (): Promise<string[]> => {
  const value = await readSetting("icons");
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && /^[a-z0-9_]{1,40}$/.test(v)) : [];
});

export const getMenus = cache(async (): Promise<Menus> => {
  const rows = await db.menu.findMany({ select: { id: true, items: true } });
  return Object.fromEntries(rows.map((m) => [m.id, parseMenuItems(m.items)]));
});
