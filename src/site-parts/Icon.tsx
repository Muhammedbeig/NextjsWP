import { colorCss } from "@/theme/css";
import { iconParts, type IconValue } from "@/theme/values";

// Material Symbols glyph. The font is loaded with only the icons the page uses (src/theme/fonts.ts).
export function Icon({ icon, colors, size }: { icon: IconValue | undefined; colors: Record<string, string>; size?: number }) {
  const parts = iconParts(icon);
  if (!parts) return null;
  return (
    <span
      aria-hidden
      className="material-symbols-outlined inline-block shrink-0 select-none leading-none"
      style={{
        fontSize: parts.size ?? size ?? 20,
        width: parts.size ?? size ?? 20,
        overflow: "hidden",
        ...(parts.color ? { color: colorCss(parts.color, colors, "text") } : {}),
      }}
    >
      {parts.name}
    </span>
  );
}
