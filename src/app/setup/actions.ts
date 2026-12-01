"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { createRateLimiter } from "@/lib/auth/rate-limit";
import { setSessionCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { saveSiteConfig } from "@/lib/settings";
import { DEFAULT_SITE } from "@/site-parts/defaults";
import { siteSchema } from "@/site-parts/schema";
import { readPackage } from "@/site-packages/format";
import { installSite } from "@/site-packages/install";
import { canUseSetup } from "@/site-packages/setup-access";
import { clearSetupState, issueSetupToken, setupKeyMatches, setupTokenValid } from "@/site-packages/setup";
import { PACKAGE_NAME, readPackageFile } from "@/site-packages/store";

export type SetupState = { error: string } | undefined;

const limiter = createRateLimiter({ max: 10, windowMs: 15 * 60 * 1000 });
const ipOf = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

// Fresh deploy in production: the SETUP_KEY from the host's environment variables opens setup for this browser.
export async function enterSetupKey(_prev: SetupState, formData: FormData): Promise<SetupState> {
  if ((await db.user.count()) > 0) redirect("/admin/login");
  const ip = await ipOf();
  if (limiter.isBlocked(ip)) return { error: "Too many attempts. Try again in 15 minutes." };
  const key = setupKeyMatches(String(formData.get("key") ?? "").slice(0, 200));
  if (!key.matches) {
    limiter.recordFailure(ip);
    return { error: key.configured ? "That setup key is not correct." : "SETUP_KEY is not set on the server." };
  }
  await issueSetupToken();
  redirect("/setup");
}

const setupInput = z
  .object({
    siteTitle: z.string().trim().min(1, "Enter a site title").max(120),
    name: z.string().trim().min(1, "Enter your name").max(100),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z.string().min(12, "Use at least 12 characters").max(200),
    password2: z.string(),
    start: z.union([z.literal("empty"), z.string().regex(/^package:/)]),
  })
  .refine((v) => v.password === v.password2, { message: "The passwords don't match", path: ["password2"] });

export async function completeSetup(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const access = canUseSetup({
    usersExist: (await db.user.count()) > 0,
    production: process.env.NODE_ENV === "production",
    tokenValid: await setupTokenValid(),
    keyConfigured: false,
    keyMatches: false,
  });
  if (!access.allowed) redirect(access.reason === "already-set-up" ? "/admin/login" : "/setup");

  const ip = await ipOf();
  if (limiter.isBlocked(ip)) return { error: "Too many attempts. Try again in 15 minutes." };
  const parsed = setupInput.safeParse(Object.fromEntries(["siteTitle", "name", "email", "password", "password2", "start"].map((k) => [k, formData.get(k) ?? ""])));
  if (!parsed.success) {
    limiter.recordFailure(ip);
    return { error: parsed.error.issues[0]?.message ?? "Check the form" };
  }
  const { siteTitle, name, email, password, start } = parsed.data;
  const pkgName = start === "empty" ? null : start.slice("package:".length);
  if (pkgName !== null && !PACKAGE_NAME.test(pkgName)) return { error: "Choose a package from the list" };

  // Only one admin can be created: the lock row's primary key makes a second, parallel setup fail.
  const passwordHash = await hashPassword(password);
  let userId: string;
  try {
    userId = await db.$transaction(async (tx) => {
      await tx.setting.create({ data: { key: "setup-lock", value: { at: new Date().toISOString() } } });
      if ((await tx.user.count()) > 0) throw new Error("already set up");
      return (await tx.user.create({ data: { email, name, passwordHash, role: "ADMIN" }, select: { id: true } })).id;
    });
  } catch {
    redirect("/admin/login");
  }
  await setSessionCookie({ sub: userId, role: "ADMIN" });

  let notice = "";
  if (pkgName) {
    try {
      await installSite(readPackage(await readPackageFile(pkgName)), userId);
    } catch (error) {
      console.error("Setup: package install failed", error);
      notice = "?notice=install-failed";
    }
  } else {
    await saveSiteConfig(siteSchema.parse({ ...DEFAULT_SITE, title: siteTitle, header: { ...DEFAULT_SITE.header, logo: { ...DEFAULT_SITE.header.logo, title: siteTitle } } }));
    await db.menu.upsert({ where: { id: "main" }, update: {}, create: { id: "main", name: "Main menu", items: [{ label: "Blog", href: "/blog" }, { label: "Authors", href: "/authors" }] } });
  }
  await clearSetupState();
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  redirect(pkgName ? `/admin/site${notice}` : "/admin");
}
