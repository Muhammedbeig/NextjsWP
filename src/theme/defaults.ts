import { generatePalette, MATERIAL_ROLES } from "./palette";
import type { Theme } from "./schema";

// The theme an empty site starts with. Saved themes replace it entirely.
export const DEFAULT_SEED = "#1f6f5c";

export const DEFAULT_THEME: Theme = {
  mode: "light",
  icons: "material-symbols-outlined",
  colors: generatePalette(DEFAULT_SEED),
  roles: MATERIAL_ROLES,
  typography: {
    fonts: { heading: "Inter", body: "Inter" },
    styles: {
      "display-lg": { size: 48, lineHeight: 56, letterSpacing: "-0.02em", weight: 800, font: "heading", mobile: { size: 34, lineHeight: 42 } },
      "headline-lg": { size: 32, lineHeight: 40, letterSpacing: "-0.01em", weight: 700, font: "heading", mobile: { size: 26, lineHeight: 34 } },
      "headline-md": { size: 26, lineHeight: 34, weight: 700, font: "heading", mobile: { size: 22, lineHeight: 30 } },
      "headline-sm": { size: 21, lineHeight: 28, weight: 600, font: "heading", mobile: { size: 19, lineHeight: 26 } },
      "title-md": { size: 17, lineHeight: 24, weight: 600, font: "heading" },
      "body-lg": { size: 18, lineHeight: 30, weight: 400 },
      "body-md": { size: 16, lineHeight: 26, weight: 400 },
      "body-sm": { size: 14, lineHeight: 22, weight: 400 },
      "label-lg": { size: 14, lineHeight: 20, weight: 600 },
      "label-md": { size: 12, lineHeight: 16, weight: 600 },
      "label-sm": { size: 11, lineHeight: 14, letterSpacing: "0.06em", weight: 700, uppercase: true },
    },
    roles: { h1: "display-lg", h2: "headline-lg", h3: "headline-md", h4: "headline-sm", body: "body-lg", small: "body-sm", eyebrow: "label-sm", price: "label-lg" },
  },
  spacing: {
    xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2.5rem", "2xl": "4rem",
    gutter: "1.5rem", margin: "2rem", "gutter-mobile": "0.75rem", "margin-mobile": "1rem",
  },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", xl: "1rem", "2xl": "1.5rem", full: "9999px" },
  shadows: {
    sm: [{ y: 1, blur: 2, color: "rgba(0,0,0,0.05)" }],
    md: [{ y: 4, blur: 12, spread: -2, color: "rgba(0,0,0,0.08)" }],
    lg: [{ y: 12, blur: 32, spread: -8, color: "rgba(0,0,0,0.14)" }],
    header: [{ y: 1, blur: 3, color: "rgba(0,0,0,0.06)" }],
  },
  container: { maxWidth: 1200 },
  buttons: { style: "solid", radius: "full" },
  images: { card: { aspect: "1/1", fit: "contain", position: "center", fill: "color", padding: 0, radius: "lg", zoom: 100 } },
};
