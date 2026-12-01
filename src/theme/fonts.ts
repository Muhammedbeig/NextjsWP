import { hasSvgIcon } from "@/site-parts/icon-paths";
import { FONT_FAMILY } from "./values";

// Curated Google Fonts with the weights each one has. Typed-in fonts ask for 400 and 700.
export const FONT_CHOICES: Record<string, string> = {
  Inter: "400;500;600;700;800",
  "Plus Jakarta Sans": "400;500;600;700;800",
  "DM Sans": "400;500;600;700;800",
  Manrope: "400;500;600;700;800",
  Poppins: "400;500;600;700;800",
  Figtree: "400;500;600;700;800",
  Outfit: "400;500;600;700;800",
  "Work Sans": "400;500;600;700;800",
  "Nunito Sans": "400;600;700;800",
  "Source Sans 3": "400;600;700;800",
  "IBM Plex Sans": "400;500;600;700",
  "Space Grotesk": "400;500;600;700",
  Montserrat: "400;500;600;700;800",
  Raleway: "400;500;600;700;800",
  Rubik: "400;500;600;700;800",
  Karla: "400;500;600;700;800",
  Archivo: "400;500;600;700;800",
  Roboto: "400;500;700;900",
  "Open Sans": "400;600;700;800",
  Lato: "400;700;900",
  "Noto Sans": "400;500;600;700;800",
  Merriweather: "400;700;900",
  Lora: "400;500;600;700",
  "Playfair Display": "400;500;600;700;800",
  "Libre Baskerville": "400;700",
  "Source Serif 4": "400;600;700;800",
  Fraunces: "400;500;600;700;800",
  "IBM Plex Serif": "400;500;600;700",
  "Noto Serif": "400;500;600;700;800",
  "DM Serif Display": "400",
};

export function googleFontsUrl(families: string[]): string | null {
  const unique = [...new Set(families)].filter((f) => FONT_FAMILY.test(f));
  if (unique.length === 0) return null;
  const params = unique.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@${FONT_CHOICES[f] ?? "400;700"}`);
  return `https://fonts.googleapis.com/css2?${params.join("&")}&display=swap`;
}

// Material Symbols limited to unmapped icons a page uses (mapped icons render as inline SVG).
export function iconFontUrl(names: Iterable<string>): string | null {
  const list = [...new Set(names)].filter((n) => /^[a-z0-9_]{1,40}$/.test(n) && !hasSvgIcon(n)).sort();
  if (list.length === 0) return null;
  return `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0..1,0&icon_names=${list.join(",")}&display=block`;
}
