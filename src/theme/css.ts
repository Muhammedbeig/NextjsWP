import { rgbTriplet } from "./color";
import { DEFAULT_THEME } from "./defaults";
import { COLOR_ROLES, TYPE_ROLES, type ColorRole, type ShadowLayer, type TextStyle, type Theme, type TypeRole } from "./schema";
import { HEX } from "./values";

// Theme JSON → CSS (SPEC.md §7.4). Pure; every value it prints was validated by themeSchema.

const MOBILE = "@media (max-width: 767.98px)";
const COLOR_VALUE = /^([a-z][a-z0-9-]{0,39})(?:\/(100|[1-9]?\d))?$/;

const fontStack = (name: string, serifish = false) =>
  `"${name}", ${serifish ? "ui-serif, Georgia, serif" : "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"}`;

function shadowCss(layers: ShadowLayer[]): string {
  if (layers.length === 0) return "none";
  return layers
    .map((l) => `${l.inset ? "inset " : ""}${l.x ?? 0}px ${l.y ?? 0}px ${l.blur ?? 0}px ${l.spread ?? 0}px ${l.color}`)
    .join(", ");
}

function styleDecls(style: TextStyle, font: "heading" | "body"): string {
  return [
    `font-family: var(--font-${style.font ?? font})`,
    `font-size: ${style.size}px`,
    `line-height: ${style.lineHeight}px`,
    style.weight ? `font-weight: ${style.weight}` : "",
    style.letterSpacing ? `letter-spacing: ${style.letterSpacing}` : "",
    style.uppercase ? "text-transform: uppercase" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

function mobileDecls(style: TextStyle): string | null {
  const m = style.mobile;
  if (!m) return null;
  const decls = [
    m.size ? `font-size: ${m.size}px` : "",
    m.lineHeight ? `line-height: ${m.lineHeight}px` : "",
    m.letterSpacing ? `letter-spacing: ${m.letterSpacing}` : "",
  ].filter(Boolean);
  return decls.length ? decls.join("; ") : null;
}

function colorVars(colors: Record<string, string>): string[] {
  return Object.entries(colors).flatMap(([name, hex]) => [`--c-${name}: ${hex}`, `--c-${name}-rgb: ${rgbTriplet(hex)}`]);
}

// Which selectors each typography role styles, besides its own .t-<role> class.
const ROLE_SELECTORS: Partial<Record<TypeRole, string[]>> = {
  h2: [".rich-text h2"],
  h3: [".rich-text h3"],
  h4: [".rich-text h4"],
  body: [".rich-text"],
};

export function themeCss(theme: Theme): string {
  const colors = theme.mode === "dark" && theme.colorsDark ? { ...theme.colors, ...theme.colorsDark } : theme.colors;
  const roleVars = COLOR_ROLES.flatMap((role) => {
    const token = theme.roles[role];
    if (colors[token]) return [`--role-${role}: var(--c-${token})`, `--role-${role}-rgb: var(--c-${token}-rgb)`];
    const fallback = DEFAULT_THEME.colors[DEFAULT_THEME.roles[role]]!;
    return [`--role-${role}: ${fallback}`, `--role-${role}-rgb: ${rgbTriplet(fallback)}`];
  });
  const { fonts, styles, roles: typeRoles } = theme.typography;
  const serif = (f: string) => /serif|baskerville|lora|merriweather|playfair|fraunces/i.test(f) && !/sans/i.test(f);

  const rootVars = [
    ...colorVars(colors),
    ...roleVars,
    `--font-heading: ${fontStack(fonts.heading, serif(fonts.heading))}`,
    `--font-body: ${fontStack(fonts.body, serif(fonts.body))}`,
    ...Object.entries(theme.spacing).map(([k, v]) => `--space-${k}: ${v}`),
    ...Object.entries(theme.radius).map(([k, v]) => `--radius-${k}: ${v}`),
    ...Object.entries(theme.shadows).map(([k, v]) => `--shadow-${k}: ${shadowCss(v)}`),
    `--container: ${theme.container.maxWidth}px`,
    `--button-radius: ${theme.radius[theme.buttons.radius] ?? "9999px"}`,
  ];

  const base = [
    `:root { ${rootVars.join("; ")}; }`,
    `.site { background: var(--role-background); color: var(--role-text); font-family: var(--font-body); }`,
    `.site h1, .site h2, .site h3, .site h4 { font-family: var(--font-heading); }`,
  ];
  if (theme.mode === "auto" && theme.colorsDark && Object.keys(theme.colorsDark).length) {
    base.push(`@media (prefers-color-scheme: dark) { :root { ${colorVars(theme.colorsDark).join("; ")}; } }`);
  }

  const components: string[] = [];
  const mobile: string[] = [];
  for (const [name, style] of Object.entries(styles)) {
    components.push(`.ts-${name} { ${styleDecls(style, "body")}; }`);
    const m = mobileDecls(style);
    if (m) mobile.push(`.ts-${name} { ${m}; }`);
  }
  for (const role of TYPE_ROLES) {
    const style = typeRoles[role] ? styles[typeRoles[role]!] : undefined;
    if (!style) continue;
    const selectors = [`.t-${role}`, ...(ROLE_SELECTORS[role] ?? [])].join(", ");
    components.push(`${selectors} { ${styleDecls(style, role.startsWith("h") ? "heading" : "body")}; }`);
    const m = mobileDecls(style);
    if (m) mobile.push(`${selectors} { ${m}; }`);
  }
  if (mobile.length) components.push(`${MOBILE} { ${mobile.join(" ")} }`);

  return [
    "@layer theme, base, components, utilities;",
    `@layer base { ${base.join(" ")} }`,
    `@layer components { ${components.join(" ")} }`,
  ].join("\n");
}

// A ColorValue (§7.2) as CSS. Unknown tokens fall back to a role instead of breaking.
export function colorCss(value: string | undefined, colors: Record<string, string>, fallback: ColorRole): string {
  const fb = `var(--role-${fallback})`;
  if (!value) return fb;
  if (HEX.test(value)) return value;
  const m = COLOR_VALUE.exec(value);
  if (!m || !colors[m[1]!]) return fb;
  return m[2] === undefined ? `var(--c-${m[1]})` : `rgb(var(--c-${m[1]}-rgb) / ${Number(m[2]) / 100})`;
}

export function themeTokens(theme: Theme) {
  return {
    colors: Object.keys(theme.colors),
    styles: Object.keys(theme.typography.styles),
    spacing: Object.keys(theme.spacing),
    radius: Object.keys(theme.radius),
    shadows: Object.keys(theme.shadows),
  };
}
