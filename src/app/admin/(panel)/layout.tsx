import Link from "next/link";
import type { Role } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth/guard";
import { logout } from "../actions";

type NavItem = { label: string; href: string; ready: boolean; roles?: Role[] };

// SPEC.md §15. Items light up as their milestones land.
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "", items: [{ label: "Dashboard", href: "/admin", ready: true }] },
  {
    group: "Content",
    items: [
      { label: "Posts", href: "/admin/posts", ready: true },
      { label: "Pages", href: "/admin/pages", ready: true, roles: ["ADMIN", "EDITOR"] },
      { label: "Authors", href: "/admin/authors", ready: true },
      { label: "Collections", href: "/admin/collections", ready: false },
      { label: "Media", href: "/admin/media", ready: false },
    ],
  },
  {
    group: "Design",
    items: [
      { label: "Templates", href: "/admin/templates", ready: false },
      { label: "Appearance", href: "/admin/appearance", ready: true, roles: ["ADMIN"] },
      { label: "Header & footer", href: "/admin/appearance/header-footer", ready: true, roles: ["ADMIN"] },
      { label: "Menus", href: "/admin/menus", ready: true, roles: ["ADMIN"] },
      { label: "Patterns", href: "/admin/patterns", ready: false },
    ],
  },
  {
    group: "Site",
    items: [
      { label: "Redirects", href: "/admin/redirects", ready: false },
      { label: "Users", href: "/admin/users", ready: false, roles: ["ADMIN"] },
      { label: "Settings", href: "/admin/settings", ready: true, roles: ["ADMIN"] },
      { label: "Site tools", href: "/admin/site", ready: true, roles: ["ADMIN"] },
    ],
  },
];

const ROLE_LABEL: Record<Role, string> = { ADMIN: "Admin", EDITOR: "Editor", AUTHOR: "Author" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
        <div className="px-5 py-4 text-lg font-semibold">NoCode CMS</div>
        <nav aria-label="Admin" className="space-y-5 px-3 pb-6">
          {NAV.map(({ group, items }) => {
            const visible = items.filter((i) => !i.roles || i.roles.includes(user.role));
            if (visible.length === 0) return null;
            return (
              <div key={group || "main"}>
                {group && (
                  <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{group}</div>
                )}
                <ul className="space-y-0.5">
                  {visible.map((item) => (
                    <li key={item.href}>
                      {item.ready ? (
                        <Link href={item.href} className="block rounded-md px-2 py-1.5 text-sm font-medium hover:bg-slate-100">
                          {item.label}
                        </Link>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-slate-400"
                        >
                          {item.label}
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase">Soon</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <span className="font-semibold md:hidden">NoCode CMS</span>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right text-sm leading-tight">
              <div className="font-medium">{user.name}</div>
              <div className="text-slate-500">{ROLE_LABEL[user.role]}</div>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
              >
                Log out
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
