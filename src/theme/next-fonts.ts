import { Plus_Jakarta_Sans } from "next/font/google";

// Bundled fonts are self-hosted by Next.js with zero external CSS requests and metric-adjusted fallback.
export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

export const BUNDLED_FONT_VARS: Record<string, string> = {
  "Plus Jakarta Sans": "var(--font-jakarta)",
};
