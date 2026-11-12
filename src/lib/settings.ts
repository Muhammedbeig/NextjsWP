import "server-only";
import { parseBylineSettings, type BylineSettings } from "@/authors/byline";
import { db } from "@/lib/db";

export async function getBylineSettings(): Promise<BylineSettings> {
  const row = await db.setting.findUnique({ where: { key: "byline" } });
  return parseBylineSettings(row?.value);
}

export async function saveBylineSettings(value: BylineSettings): Promise<void> {
  await db.setting.upsert({ where: { key: "byline" }, update: { value }, create: { key: "byline", value } });
}
