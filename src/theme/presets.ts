import { generatePalette } from "./palette";
import type { ShadowLayer } from "./schema";

export const PALETTE_PRESETS = [
  { id: "forest", name: "Forest", seed: "#1f6f5c" },
  { id: "coffee", name: "Coffee house", seed: "#006241" },
  { id: "ocean", name: "Ocean", seed: "#1d5fa8" },
  { id: "sunset", name: "Sunset", seed: "#c2410c" },
  { id: "plum", name: "Plum", seed: "#7b3fa0" },
  { id: "slate", name: "Slate", seed: "#475569" },
] as const;

export function presetColors(id: string): Record<string, string> | null {
  const preset = PALETTE_PRESETS.find((p) => p.id === id);
  return preset ? generatePalette(preset.seed) : null;
}

export const RADIUS_PRESETS: Record<string, Record<string, string>> = {
  Sharp: { sm: "0.125rem", md: "0.25rem", lg: "0.375rem", xl: "0.5rem", "2xl": "0.75rem", full: "9999px" },
  Soft: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", xl: "1rem", "2xl": "1.5rem", full: "9999px" },
  Round: { sm: "0.5rem", md: "0.875rem", lg: "1.25rem", xl: "1.75rem", "2xl": "2.5rem", full: "9999px" },
};

export const SPACING_PRESETS: Record<string, Record<string, string>> = {
  Compact: { xs: "0.125rem", sm: "0.375rem", md: "0.75rem", lg: "1rem", xl: "1.75rem", "2xl": "3rem" },
  Comfortable: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2.5rem", "2xl": "4rem" },
  Airy: { xs: "0.375rem", sm: "0.75rem", md: "1.25rem", lg: "2rem", xl: "3.5rem", "2xl": "6rem" },
};

export const SHADOW_PRESETS: Record<string, ShadowLayer[]> = {
  None: [],
  Subtle: [{ y: 1, blur: 3, color: "rgba(0,0,0,0.06)" }],
  Soft: [{ y: 4, blur: 12, spread: -2, color: "rgba(0,0,0,0.08)" }],
  Strong: [{ y: 12, blur: 32, spread: -8, color: "rgba(0,0,0,0.16)" }],
};
