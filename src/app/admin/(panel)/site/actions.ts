"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/guard";
import { verifyPassword } from "@/lib/auth/password";
import { clearSessionCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { exportSite } from "@/site-packages/export";
import { PackageError, readPackage } from "@/site-packages/format";
import { installSite } from "@/site-packages/install";
import { issueSetupToken, wipeEverything } from "@/site-packages/setup";
import { deletePackage, PACKAGE_NAME, readPackageFile } from "@/site-packages/store";

export type ToolState = { ok?: string; error?: string } | undefined;

const nameSchema = z.string().regex(PACKAGE_NAME);

function failure(error: unknown, fallback: string): ToolState {
  if (error instanceof PackageError) return { error: error.message };
  console.error(fallback, error);
  return { error: fallback };
}

export async function saveSiteNowAction(): Promise<ToolState> {
  await requireRole("ADMIN");
  try {
    const result = await exportSite();
    revalidatePath("/admin/site");
    const skipped = result.skipped.length ? ` Skipped (no longer valid): ${result.skipped.join(", ")}.` : "";
    return { ok: `Saved "${result.manifest.title}" as ${result.name}.${skipped}` };
  } catch (error) {
    return failure(error, "The site could not be saved.");
  }
}

export async function deletePackageAction(_prev: ToolState, formData: FormData): Promise<ToolState> {
  await requireRole("ADMIN");
  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: "Unknown package" };
  await deletePackage(name.data);
  revalidatePath("/admin/site");
  return { ok: "Package deleted." };
}

export async function installPackageAction(_prev: ToolState, formData: FormData): Promise<ToolState> {
  const user = await requireRole("ADMIN");
  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: "Unknown package" };
  if (formData.get("confirm") !== "REPLACE") return { error: "Type REPLACE to confirm." };
  try {
    const pkg = readPackage(await readPackageFile(name.data)); // check it before touching anything
    if (formData.get("saveFirst") === "on") await exportSite();
    await installSite(pkg, user.id);
  } catch (error) {
    return failure(error, "The package could not be installed.");
  }
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return { ok: "Installed. The site now shows the package's content and design." };
}

export async function wipeSiteAction(_prev: ToolState, formData: FormData): Promise<ToolState> {
  const user = await requireRole("ADMIN");
  const title = String(formData.get("title") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (title !== (await getSiteConfig()).title) return { error: "Type the site title exactly as shown." };
  const account = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!account || !(await verifyPassword(password.slice(0, 200), account.passwordHash))) return { error: "Your password is incorrect." };

  try {
    if (formData.get("saveFirst") === "on") await exportSite();
    await wipeEverything();
  } catch (error) {
    return failure(error, "The site could not be removed.");
  }
  await clearSessionCookie();
  await issueSetupToken();
  revalidatePath("/", "layout");
  redirect("/setup");
}
