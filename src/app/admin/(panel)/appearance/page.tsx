import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/guard";
import { getSiteConfig, getTheme } from "@/lib/settings";
import { Customizer } from "./customizer";

export const metadata: Metadata = { title: "Appearance" };

export default async function AppearancePage() {
  await requireRole("ADMIN");
  const [theme, site] = await Promise.all([getTheme(), getSiteConfig()]);
  return <Customizer initialTheme={theme} initialSite={site} />;
}
