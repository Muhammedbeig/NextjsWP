import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { ImportPackage } from "@/site-packages/ImportPackage";
import { canUseSetup } from "@/site-packages/setup-access";
import { setupKeyMatches, setupTokenValid } from "@/site-packages/setup";
import { listPackages } from "@/site-packages/store";
import { SetupForm, SetupKeyForm } from "./setup-forms";

export const metadata: Metadata = { title: "Set up your site", robots: { index: false } };

// First-run screen (like WordPress's install): only while the site has no users.
export default async function SetupPage() {
  await connection();
  const access = canUseSetup({
    usersExist: (await db.user.count()) > 0,
    production: process.env.NODE_ENV === "production",
    tokenValid: await setupTokenValid(),
    keyConfigured: setupKeyMatches(undefined).configured,
    keyMatches: false,
  });
  if (!access.allowed && access.reason === "already-set-up") redirect("/admin/login");

  return (
    <main className="flex min-h-screen items-start justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg space-y-5 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold">Set up your site</h1>
          <p className="text-sm text-slate-500">Create the first admin, then start empty or install a saved site package.</p>
        </div>
        {access.allowed ? (
          <>
            <SetupForm packages={await listPackages()} />
            <ImportPackage label="Or upload a package (.zip) to add it to the list" />
          </>
        ) : access.reason === "needs-key" ? (
          <>
            <p className="text-sm">Enter the setup key from your server&apos;s environment variables (SETUP_KEY).</p>
            <SetupKeyForm />
          </>
        ) : (
          <p className="text-sm">
            This site isn&apos;t set up yet. Add an environment variable <code className="rounded bg-slate-100 px-1">SETUP_KEY</code> (at least 12 random
            characters) in your hosting panel, restart the app, and come back here.
          </p>
        )}
      </div>
    </main>
  );
}
