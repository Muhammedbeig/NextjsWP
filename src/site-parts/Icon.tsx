import { colorCss } from "@/theme/css";
import { iconParts, type IconValue } from "@/theme/values";
import { IconGlyph } from "./icon-paths";

// Renders inline Material Symbols SVGs when mapped (0 network requests), falling back to font glyph otherwise.
export function Icon({ icon, colors, size }: { icon: IconValue | undefined; colors: Record<string, string>; size?: number }) {
  const parts = iconParts(icon);
  if (!parts) return null;
  const px = parts.size ?? size ?? 20;
  return (
    <IconGlyph
      name={parts.name}
      size={px}
      style={parts.color ? { color: colorCss(parts.color, colors, "text") } : undefined}
    />
  );
}
