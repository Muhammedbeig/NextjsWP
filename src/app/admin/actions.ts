"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { getDummyHash, verifyPassword } from "@/lib/auth/password";
import { loginLimiter } from "@/lib/auth/rate-limit";
import { safeNext } from "@/lib/auth/safe-next";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";

export type LoginState = { error: string } | undefined;

const WRONG = "Email or password is incorrect";

const loginInput = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginInput.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: WRONG };
  const { email, password, next } = parsed.data;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${email}|${ip}`;
  if (loginLimiter.isBlocked(key)) {
    return { error: "Too many failed attempts. Try again in 15 minutes." };
  }

  const user = await db.user.findUnique({ where: { email } });
  // Always run bcrypt, so an unknown email takes as long as a wrong password.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) {
    loginLimiter.recordFailure(key);
    return { error: WRONG };
  }

  loginLimiter.reset(key);
  await setSessionCookie({ sub: user.id, role: user.role });
  redirect(safeNext(next));
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/admin/login");
}
