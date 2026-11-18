import type { Metadata } from "next";
import { ui } from "@/components/ui/styles";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { parseMenuItems } from "@/site-parts/menus";
import { MenusEditor } from "./menus-editor";

export const metadata: Metadata = { title: "Menus" };

export default async function MenusPage() {
  await requireRole("ADMIN");
  const menus = await db.menu.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className={ui.h1}>Menus</h1>
        <p className={ui.muted}>Named lists of links. Use them in the header and footer under Appearance › Header & footer.</p>
      </div>
      <MenusEditor initial={menus.map((m) => ({ id: m.id, name: m.name, items: parseMenuItems(m.items) }))} />
    </div>
  );
}
