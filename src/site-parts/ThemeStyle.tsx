import { themeCss } from "@/theme/css";
import { googleFontsUrl, iconFontUrl } from "@/theme/fonts";
import { BUNDLED_FONT_VARS } from "@/theme/next-fonts";
import type { Theme } from "@/theme/schema";

// The theme stylesheet plus optional external font links. Bundled fonts & inline SVG icons skip Google Fonts entirely.
export function ThemeStyle({ theme, icons = [] }: { theme: Theme; icons?: string[] }) {
  const externalFamilies = [theme.typography.fonts.heading, theme.typography.fonts.body].filter((f) => !(f in BUNDLED_FONT_VARS));
  const fonts = googleFontsUrl(externalFamilies);
  const iconFont = iconFontUrl(icons);
  const needsGoogleFonts = Boolean(fonts || iconFont);
  return (
    <>
      {needsGoogleFonts && (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        </>
      )}
      {fonts && <link rel="stylesheet" href={fonts} precedence="theme-fonts" />}
      {iconFont && <link rel="stylesheet" href={iconFont} precedence="theme-fonts" />}
      <style id="theme-css" dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
    </>
  );
}
