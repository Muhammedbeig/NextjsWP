import { z } from "zod";
import { isSafeUrl } from "@/lib/url";
import { tokenName } from "@/theme/values";

// Named menus (SPEC.md §5 Menu, §15 /admin/menus). One level of sub-items.

const label = z.string().trim().min(1, "Every item needs a label").max(80);
const href = z
  .string()
  .trim()
  .max(500)
  .refine((v) => isSafeUrl(v), "Links must start with https://, /, #, mailto: or tel:")
  .optional();

export const menuChildSchema = z.strictObject({ label, href });
export const menuItemSchema = z.strictObject({ label, href, children: z.array(menuChildSchema).max(30).optional() });
export const menuItemsSchema = z.array(menuItemSchema).max(60);
export const menuIdSchema = tokenName;

export type MenuItem = z.infer<typeof menuItemSchema>;
export type Menus = Record<string, MenuItem[]>;

export function parseMenuItems(value: unknown): MenuItem[] {
  const parsed = menuItemsSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}
