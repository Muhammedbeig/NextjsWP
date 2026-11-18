import { themeCss } from "@/theme/css";
import { googleFontsUrl, iconFontUrl } from "@/theme/fonts";
import type { Theme } from "@/theme/schema";

// The theme stylesheet plus font links. React hoists the <link>s into <head>.
export function ThemeStyle({ theme, icons = [] }: { theme: Theme; icons?: string[] }) {
  const fonts = googleFontsUrl([theme.typography.fonts.heading, theme.typography.fonts.body]);
  const iconFont = iconFontUrl(icons);
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {fonts && <link rel="stylesheet" href={fonts} precedence="theme-fonts" />}
      {iconFont && <link rel="stylesheet" href={iconFont} precedence="theme-fonts" />}
      <style id="theme-css" dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
    </>
  );
}
