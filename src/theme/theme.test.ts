import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { menuItemsSchema } from "@/site-parts/menus";
import { siteSchema } from "@/site-parts/schema";
import { contrastRatio } from "./color";
import { colorCss, themeCss } from "./css";
import { DEFAULT_THEME } from "./defaults";
import { generatePalette, contrastWarnings } from "./palette";
import { themeSchema } from "./schema";

const reference = JSON.parse(readFileSync("spec/examples/menu-price-guide.template.json", "utf8"));

describe("schemas accept the reference template", () => {
  it("parses theme, site and menus unchanged", () => {
    const theme = themeSchema.safeParse(reference.theme);
    expect(theme.success, JSON.stringify(theme.error?.issues)).toBe(true);
    const site = siteSchema.safeParse(reference.site);
    expect(site.success, JSON.stringify(site.error?.issues)).toBe(true);
    for (const [id, items] of Object.entries(reference.menus)) {
      expect(menuItemsSchema.safeParse(items).success, id).toBe(true);
    }
  });

  it("accepts the default theme", () => {
    expect(themeSchema.safeParse(DEFAULT_THEME).success).toBe(true);
  });
});

describe("schemas reject CSS injection", () => {
  const theme = (patch: object) => themeSchema.safeParse({ ...DEFAULT_THEME, ...patch }).success;
  it("rejects unsafe values", () => {
    expect(theme({ colors: { primary: "red;}body{display:none" } })).toBe(false);
    expect(theme({ colors: { "bad name": "#fff" } })).toBe(false);
    expect(theme({ spacing: { md: "url(x)" } })).toBe(false);
    expect(theme({ radius: { md: "expression(alert(1))" } })).toBe(false);
    expect(theme({ shadows: { sm: [{ color: "red;}x{" }] } })).toBe(false);
    expect(theme({ shadows: { sm: [{ color: "#000", extra: 1 }] } })).toBe(false);
    expect(theme({ typography: { ...DEFAULT_THEME.typography, fonts: { heading: 'Inter"; }', body: "Inter" } } })).toBe(false);
    expect(theme({ container: { maxWidth: "100%" } })).toBe(false);
  });

  it("rejects unsafe card image values", () => {
    const card = (c: object) => theme({ images: { card: c } });
    expect(card({ aspect: "1/1;}body{display:none" })).toBe(false);
    expect(card({ fit: "fill" })).toBe(false);
    expect(card({ position: "50% 50%;}" })).toBe(false);
    expect(card({ background: "red;}x{" })).toBe(false);
    expect(card({ radius: "lg;}" })).toBe(false);
    expect(card({ padding: 500 })).toBe(false);
    expect(card({ zoom: 1000 })).toBe(false);
    expect(card({ extra: 1 })).toBe(false);
    expect(card({ aspect: "auto", background: "primary/20", radius: "lg" })).toBe(true);
  });

  it("rejects unsafe header values and links", () => {
    const site = (header: object) => siteSchema.safeParse({ ...reference.site, header: { ...reference.site.header, ...header } }).success;
    expect(site({ background: "red;}" })).toBe(false);
    expect(site({ actions: [{ type: "button", text: "x", href: "javascript:alert(1)" }] })).toBe(false);
    expect(menuItemsSchema.safeParse([{ label: "x", href: "javascript:alert(1)" }]).success).toBe(false);
  });
});

describe("themeCss", () => {
  const css = themeCss(themeSchema.parse(reference.theme));

  it("emits color, role, spacing and shadow variables", () => {
    expect(css).toContain("--c-primary: #00482f");
    expect(css).toContain("--c-primary-rgb: 0 72 47");
    expect(css).toContain("--role-header: var(--c-surface-container-lowest)");
    expect(css).toContain("--space-xl: 2.5rem");
    expect(css).toContain("--shadow-header: 0px 2px 8px -2px rgba(30,57,50,0.06), 0px 1px 3px -1px rgba(0,0,0,0.04)");
    expect(css).toContain("--container: 1280px");
  });

  it("emits text styles, type roles and mobile overrides in layers", () => {
    expect(css.startsWith("@layer theme, base, components, utilities;")).toBe(true);
    expect(css).toContain(".ts-display-lg { font-family: var(--font-body); font-size: 48px; line-height: 56px; font-weight: 800; letter-spacing: -0.02em; }");
    expect(css).toContain(".t-h2, .rich-text h2 {");
    expect(css).toMatch(/@media \(max-width: 767\.98px\) \{ .*\.ts-display-lg \{ font-size: 32px; line-height: 40px; letter-spacing: -0\.015em; \}/);
  });

  it("frames card images from one setting (defaults: whole photo, square)", () => {
    expect(css).toContain("aspect-ratio: 1 / 1; background: var(--c-surface-container); padding: 0px; border-radius: 0;");
    expect(css).toContain("object-fit: contain; object-position: center; transform: none;");
    expect(css).toContain(".card-media-blur { display: none; }");

    const custom = themeCss(themeSchema.parse({ ...reference.theme, images: { card: { aspect: "4/3", fill: "blur", padding: 8, radius: "lg", zoom: 90, background: "primary/10" } } }));
    expect(custom).toContain("aspect-ratio: 4 / 3; background: rgb(var(--c-primary-rgb) / 0.1); padding: 8px; border-radius: var(--radius-lg);");
    expect(custom).toContain("transform: scale(0.9)");
    expect(custom).toContain(".card-media-blur { display: block;");

    const own = themeCss(themeSchema.parse({ ...reference.theme, images: { card: { aspect: "auto", fill: "blur" } } }));
    expect(own).toContain("aspect-ratio: auto;");
    expect(own).toContain("height: auto;");
    expect(own).toContain(".card-media-blur { display: none; }");
  });
});

describe("colorCss", () => {
  const colors = { primary: "#00482f" };
  it("handles tokens, opacity, hex and unknown names", () => {
    expect(colorCss("primary", colors, "accent")).toBe("var(--c-primary)");
    expect(colorCss("primary/80", colors, "accent")).toBe("rgb(var(--c-primary-rgb) / 0.8)");
    expect(colorCss("#abc", colors, "accent")).toBe("#abc");
    expect(colorCss("nope", colors, "text")).toBe("var(--role-text)");
    expect(colorCss("red;}x{", colors, "text")).toBe("var(--role-text)");
    expect(colorCss(undefined, colors, "header")).toBe("var(--role-header)");
  });
});

describe("palette", () => {
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#777777")).toBe(1);
  });

  it("generates the full Material token set with readable pairs", () => {
    for (const seed of ["#1f6f5c", "#c2410c", "#ffeb3b", "#1d5fa8"]) {
      const colors = generatePalette(seed);
      for (const key of Object.keys(reference.theme.colors)) expect(colors[key], `${seed} ${key}`).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrastRatio(colors["on-primary"]!, colors.primary!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastWarnings({ colors, roles: DEFAULT_THEME.roles })).toEqual([]);
    }
  });
});
