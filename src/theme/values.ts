import { z } from "zod";

// Typed style values (SPEC.md §7.2, §16). Every string here may end up in CSS, so each is a strict pattern.

export const TOKEN_NAME = /^[a-z][a-z0-9-]{0,39}$/;
export const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
export const LENGTH = /^(?:0|\d{1,4}(?:\.\d{1,3})?(?:px|rem|em))$/;
export const LETTER_SPACING = /^-?(?:0|\d{1,2}(?:\.\d{1,4})?|\.\d{1,4})(?:em|px)?$/;
export const RGBA = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d{1,3})\s*)?\)$/;
export const FONT_FAMILY = /^[A-Za-z0-9][A-Za-z0-9 ]{0,49}$/;
export const ICON_NAME = /^[a-z0-9_]{1,40}$/;
const COLOR_VALUE = /^(?:#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})|[a-z][a-z0-9-]{0,39}(?:\/(?:100|[1-9]?\d))?)$/i;

// Keys of spacing, radius, shadows and text styles: "2xl", "marginMobile", "display-lg".
export const SCALE_KEY = /^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/;

export const tokenName = z.string().regex(TOKEN_NAME, "Names use lowercase letters, numbers and dashes");
export const scaleKey = z.string().regex(SCALE_KEY, "Names use letters, numbers and dashes");
export const hexColor = z.string().regex(HEX, "Use a hex color like #1a2b3c");
export const length = z.string().regex(LENGTH, "Use a size like 1rem or 16px");
export const colorValue = z.string().regex(COLOR_VALUE, "Use a color name, name/opacity or a hex color");
export const iconName = z.string().regex(ICON_NAME, "Icon names use lowercase letters, numbers and _");

export const iconValue = z.union([
  iconName,
  z.strictObject({ name: iconName, color: colorValue.optional(), size: z.number().int().min(8).max(96).optional() }),
]);
export type IconValue = z.infer<typeof iconValue>;

export const BREAKPOINTS = ["sm", "md", "lg", "xl"] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];
export const BREAKPOINT_PX: Record<Breakpoint, number> = { sm: 640, md: 768, lg: 1024, xl: 1280 };

export const visibility = z.strictObject({
  hideBelow: z.enum(BREAKPOINTS).optional(),
  hideAbove: z.enum(BREAKPOINTS).optional(),
});
export type Visibility = z.infer<typeof visibility>;

export function visibilityClass(v: Visibility | undefined): string {
  if (!v) return "";
  return [v.hideBelow && `hide-below-${v.hideBelow}`, v.hideAbove && `hide-above-${v.hideAbove}`].filter(Boolean).join(" ");
}

export function iconParts(icon: IconValue | undefined): { name: string; color?: string; size?: number } | null {
  if (!icon) return null;
  return typeof icon === "string" ? { name: icon } : icon;
}
