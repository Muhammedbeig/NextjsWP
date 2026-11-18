import { contrastRatio, hexToRgb, hslToRgb, luminance, rgbToHex, rgbToHsl } from "./color";
import type { ColorRole, Theme } from "./schema";

// Material-3-style token set generated from one seed color, and contrast checks.

type Tones = (tone: number) => string;

// Tone = perceptual lightness L* (0–100), as in Material. Search the HSL lightness whose luminance matches.
function toneLuminance(tone: number): number {
  return tone > 8 ? ((tone + 16) / 116) ** 3 : tone / 903.3;
}

function tonal(h: number, s: number): Tones {
  return (tone) => {
    const target = toneLuminance(tone);
    let lo = 0;
    let hi = 100;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (luminance(rgbToHex(hslToRgb(h, s, mid))) < target) lo = mid;
      else hi = mid;
    }
    return rgbToHex(hslToRgb(h, s, (lo + hi) / 2));
  };
}

export function generatePalette(seed: string): Record<string, string> {
  const { h, s } = rgbToHsl(hexToRgb(seed));
  const sat = Math.max(s, 35);
  const p = tonal(h, sat);
  const sec = tonal(h, Math.min(sat * 0.35, 30));
  const ter = tonal(h + 60, Math.min(sat * 0.6, 50));
  const err = tonal(4, 75);
  const n = tonal(h, 6);
  const nv = tonal(h, 12);

  const group = (name: string, t: Tones) => ({
    [name]: t(32),
    [`on-${name}`]: t(100),
    [`${name}-container`]: t(88),
    [`on-${name}-container`]: t(12),
    [`${name}-fixed`]: t(90),
    [`${name}-fixed-dim`]: t(78),
    [`on-${name}-fixed`]: t(10),
    [`on-${name}-fixed-variant`]: t(28),
  });

  return {
    ...group("primary", p),
    "inverse-primary": p(78),
    ...group("secondary", sec),
    ...group("tertiary", ter),
    error: err(40),
    "on-error": err(100),
    "error-container": err(92),
    "on-error-container": err(15),
    background: n(98),
    "on-background": n(10),
    surface: n(98),
    "surface-bright": n(98),
    "surface-dim": n(87),
    "surface-tint": p(32),
    "surface-variant": nv(90),
    "surface-container-lowest": n(100),
    "surface-container-low": n(96),
    "surface-container": n(94),
    "surface-container-high": n(92),
    "surface-container-highest": n(90),
    "on-surface": n(10),
    "on-surface-variant": nv(30),
    "inverse-surface": n(20),
    "inverse-on-surface": n(95),
    outline: nv(50),
    "outline-variant": nv(80),
  };
}

export const MATERIAL_ROLES: Theme["roles"] = {
  background: "background",
  text: "on-surface",
  mutedText: "on-surface-variant",
  accent: "primary",
  accentText: "on-primary",
  header: "surface-container-lowest",
  headerText: "on-surface",
  footer: "surface-container-low",
  footerText: "on-surface-variant",
  card: "surface-container-lowest",
  border: "outline-variant",
};

export type ContrastWarning = { fg: string; bg: string; ratio: number; label: string };

const ROLE_PAIRS: [ColorRole, ColorRole, string][] = [
  ["text", "background", "Text on background"],
  ["mutedText", "background", "Muted text on background"],
  ["accentText", "accent", "Button text on accent"],
  ["headerText", "header", "Header text on header"],
  ["footerText", "footer", "Footer text on footer"],
  ["text", "card", "Text on cards"],
];

// Pairs below WCAG AA (4.5:1): every on-X / X token pair and the role pairs.
export function contrastWarnings(theme: Pick<Theme, "colors" | "roles">, min = 4.5): ContrastWarning[] {
  const out: ContrastWarning[] = [];
  const c = theme.colors;
  for (const name of Object.keys(c)) {
    if (!name.startsWith("on-")) continue;
    const bg = name.slice(3);
    if (c[bg]) {
      const ratio = contrastRatio(c[name]!, c[bg]!);
      if (ratio < min) out.push({ fg: name, bg, ratio, label: `${name} on ${bg}` });
    }
  }
  for (const [fgRole, bgRole, label] of ROLE_PAIRS) {
    const fg = c[theme.roles[fgRole]];
    const bg = c[theme.roles[bgRole]];
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    const limit = fgRole === "mutedText" ? 3 : min;
    if (ratio < limit) out.push({ fg: theme.roles[fgRole], bg: theme.roles[bgRole], ratio, label });
  }
  return out;
}
