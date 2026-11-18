import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/guard";
import { getMenus, getSiteConfig, getTheme } from "@/lib/settings";
import { db } from "@/lib/db";
import { HeaderFooterBuilder } from "./builder";

export const metadata: Metadata = { title: "Header & footer" };

export default async function HeaderFooterPage() {
  await requireRole("ADMIN");
  const [theme, site, menus, menuList] = await Promise.all([
    getTheme(),
    getSiteConfig(),
    getMenus(),
    db.menu.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return <HeaderFooterBuilder initialSite={site} theme={theme} menus={menus} menuList={menuList} />;
}
