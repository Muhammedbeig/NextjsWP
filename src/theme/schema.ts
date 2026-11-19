import { z } from "zod";
import { colorValue, FONT_FAMILY, HEX, hexColor, length, LETTER_SPACING, RGBA, scaleKey, tokenName } from "./values";

// Theme JSON, Setting["theme"] (SPEC.md §7.1).

export const COLOR_ROLES = [
  "background", "text", "mutedText", "accent", "accentText", "header", "headerText", "footer", "footerText", "card", "border",
] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];

export const TYPE_ROLES = ["h1", "h2", "h3", "h4", "body", "small", "eyebrow", "price"] as const;
export type TypeRole = (typeof TYPE_ROLES)[number];

const textStyleBase = {
  size: z.number().min(8).max(200),
  lineHeight: z.number().min(8).max(240),
  letterSpacing: z.string().regex(LETTER_SPACING, "Use a value like -0.02em").optional(),
  weight: z.number().int().min(100).max(900).multipleOf(100).optional(),
};

export const textStyleSchema = z.strictObject({
  ...textStyleBase,
  font: z.enum(["heading", "body"]).optional(),
  uppercase: z.boolean().optional(),
  mobile: z.strictObject({ size: textStyleBase.size.optional(), lineHeight: textStyleBase.lineHeight.optional(), letterSpacing: textStyleBase.letterSpacing }).optional(),
});
export type TextStyle = z.infer<typeof textStyleSchema>;

export const shadowLayerSchema = z.strictObject({
  x: z.number().min(-100).max(100).optional(),
  y: z.number().min(-100).max(100).optional(),
  blur: z.number().min(0).max(200).optional(),
  spread: z.number().min(-100).max(100).optional(),
  color: z.string().refine((v) => HEX.test(v) || RGBA.test(v), "Use a hex or rgba() color"),
  inset: z.boolean().optional(),
});
export type ShadowLayer = z.infer<typeof shadowLayerSchema>;

// How every product-card photo sits in its frame (one setting for the whole site).
export const IMAGE_ASPECTS = ["auto", "1/1", "4/3", "3/4", "3/2", "2/3", "16/9"] as const;
export const IMAGE_POSITIONS = ["center", "top", "bottom", "left", "right"] as const;
export const cardImageSchema = z.strictObject({
  aspect: z.enum(IMAGE_ASPECTS).default("1/1"), // "auto" = the photo's own shape
  fit: z.enum(["contain", "cover"]).default("contain"), // contain = whole photo, never cropped
  position: z.enum(IMAGE_POSITIONS).default("center"),
  fill: z.enum(["color", "blur"]).default("color"), // what shows in empty space around a contained photo
  background: colorValue.optional(), // default: surface-container, else the card color
  padding: z.number().int().min(0).max(48).default(0),
  radius: scaleKey.optional(), // a theme radius; none = square corners
  zoom: z.number().int().min(50).max(150).default(100),
});
export type CardImage = z.infer<typeof cardImageSchema>;

const tokenRecord =<T extends z.ZodType>(value: T, max = 200) =>
  z.record(tokenName, value).refine((r) => Object.keys(r).length <= max, `At most ${max} entries`);
const scaleRecord = <T extends z.ZodType>(value: T, max: number) =>
  z.record(scaleKey, value).refine((r) => Object.keys(r).length <= max, `At most ${max} entries`);

export const themeSchema = z.strictObject({
  mode: z.enum(["light", "dark", "auto"]).default("light"),
  icons: z.literal("material-symbols-outlined").default("material-symbols-outlined"),
  colors: tokenRecord(hexColor).refine((c) => Object.keys(c).length > 0, "Add at least one color"),
  colorsDark: tokenRecord(hexColor).optional(),
  roles: z.strictObject(Object.fromEntries(COLOR_ROLES.map((r) => [r, tokenName])) as Record<ColorRole, typeof tokenName>),
  typography: z.strictObject({
    fonts: z.strictObject({
      heading: z.string().regex(FONT_FAMILY, "Use a font name like Inter"),
      body: z.string().regex(FONT_FAMILY, "Use a font name like Inter"),
    }),
    styles: scaleRecord(textStyleSchema, 60),
    roles: z.partialRecord(z.enum(TYPE_ROLES), scaleKey),
  }),
  spacing: scaleRecord(length, 40),
  radius: scaleRecord(length, 20),
  shadows: scaleRecord(z.array(shadowLayerSchema).max(4), 20).default({}),
  container: z.strictObject({ maxWidth: z.number().int().min(480).max(2400) }).default({ maxWidth: 1200 }),
  buttons: z
    .strictObject({ style: z.enum(["solid", "outline", "soft"]), radius: scaleKey })
    .default({ style: "solid", radius: "full" }),
  images: z.strictObject({ card: cardImageSchema.prefault({}) }).prefault({}),
});

export type Theme = z.infer<typeof themeSchema>;
export type ThemeInput = z.input<typeof themeSchema>;
