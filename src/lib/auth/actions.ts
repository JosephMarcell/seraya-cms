"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { logAudit } from "@/lib/audit";
import { DUMMY_HASH, verifyPassword } from "./password";
import { createSession, deleteSession, getCurrentUser } from "./session";

export type LoginState = { error?: string; email?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  // Small fixed delay blunts online guessing without extra infrastructure.
  await new Promise((r) => setTimeout(r, 400));

  const [user] = email
    ? await db
        .select({ id: schema.adminUsers.id, passwordHash: schema.adminUsers.passwordHash, active: schema.adminUsers.active })
        .from(schema.adminUsers)
        .where(eq(schema.adminUsers.email, email))
    : [];
  // Always run one hash comparison so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok || !user.active) {
    return { error: "Invalid email or password.", email };
  }

  await createSession(user.id);
  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, user.id));
  await logAudit(user.id, "auth.login", "Signed in to admin");

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout(): Promise<void> {
  const user = await getCurrentUser();
  await deleteSession();
  if (user) await logAudit(user.id, "auth.logout", "Signed out of admin");
  redirect("/admin/login");
}
