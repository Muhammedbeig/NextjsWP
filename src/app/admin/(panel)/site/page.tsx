import type { Metadata } from "next";
import { ui } from "@/components/ui/styles";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { listPackages } from "@/site-packages/store";
import { ImportPackage } from "@/site-packages/ImportPackage";
import { PackageList, SaveNow, WipeSite } from "./site-tools";

export const metadata: Metadata = { title: "Site tools" };

async function databaseStatus() {
  try {
    const [[version], migrations, counts] = await Promise.all([
      db.$queryRaw<{ v: string }[]>`SELECT VERSION() AS v`,
      db.$queryRaw<{ migration_name: string; finished_at: Date | null }[]>`SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at`,
      Promise.all([db.user.count(), db.author.count(), db.post.count(), db.page.count(), db.menu.count(), db.media.count(), db.setting.count()]),
    ]);
    const [users, authors, posts, pages, menus, media, settings] = counts;
    return {
      ok: true as const,
      version: version?.v ?? "unknown",
      applied: migrations.filter((m) => m.finished_at).length,
      latest: migrations.at(-1)?.migration_name ?? "none",
      failed: migrations.filter((m) => !m.finished_at).map((m) => m.migration_name),
      rows: { users, authors, posts, pages, menus, media, settings },
    };
  } catch (error) {
    console.error("Database status failed", error);
    return { ok: false as const };
  }
}

export default async function SiteToolsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireRole("ADMIN");
  const [status, packages, site, { notice }] = await Promise.all([databaseStatus(), listPackages(), getSiteConfig(), searchParams]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className={ui.h1}>Site tools</h1>
        <p className={ui.muted}>Save this website as a package, install another one, or remove everything and start over.</p>
      </div>
      {notice === "install-failed" && (
        <p role="alert" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Your admin account was created, but the chosen package could not be installed. Try installing it again below.
        </p>
      )}

      <section aria-labelledby="db-h" className={ui.card}>
        <h2 id="db-h" className="mb-2 text-lg font-semibold">Database</h2>
        {status.ok ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium text-emerald-700">Connected</span> · {status.version} · {status.applied} migration(s) applied, latest{" "}
              <code className="rounded bg-slate-100 px-1">{status.latest}</code>
            </p>
            {status.failed.length > 0 && <p className="text-red-700">Unfinished migration: {status.failed.join(", ")}</p>}
            <ul className="flex flex-wrap gap-2">
              {Object.entries(status.rows).map(([k, n]) => (
                <li key={k} className="rounded bg-slate-100 px-2 py-0.5">
                  {k}: <span className="font-semibold">{n}</span>
                </li>
              ))}
            </ul>
            <p className={ui.muted}>
              Tables are created and updated automatically on every deployment (locally: <code>npm run db:migrate</code>). The database itself is created or
              deleted in your host&apos;s panel (Hostinger: hPanel → Databases).
            </p>
          </div>
        ) : (
          <p className="text-sm text-red-700">Can&apos;t reach the database. Check DATABASE_URL and that the database server is running.</p>
        )}
      </section>

      <section aria-labelledby="pkg-h" className={ui.card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="pkg-h" className="text-lg font-semibold">Site packages</h2>
          <SaveNow />
        </div>
        <p className={`${ui.muted} mb-4`}>
          A package holds the whole website: pages, posts, authors, menus, theme, header &amp; footer, and all images. It never holds user accounts.
          Packages stay here even after a full wipe.
        </p>
        <PackageList packages={packages} />
        <ImportPackage />
      </section>

      <section aria-labelledby="wipe-h" className={`${ui.card} border-red-200`}>
        <h2 id="wipe-h" className="mb-1 text-lg font-semibold text-red-800">Remove this website and start over</h2>
        <p className={`${ui.muted} mb-4`}>
          Deletes everything in the database (content, design, settings and all user accounts, including yours) and every uploaded image. You are
          then taken to the setup screen to create a new admin and start empty or install a package.
        </p>
        <WipeSite siteTitle={site.title} />
      </section>
    </div>
  );
}
