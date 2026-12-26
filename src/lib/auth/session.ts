import "server-only";
import { and, eq } from "drizzle-orm";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import { readSession, SESSION_COOKIE, SESSION_TTL_SECONDS, signSession } from "./jwt";
import { can, type Permission, type Role } from "./permissions";

/**
 * Data Access Layer for admin sessions. Every admin page, server action and
 * route handler checks the user itself; the proxy redirect is only UX.
 * The user row is re-read per request, so role changes and deactivation apply immediately.
 */

export type CurrentUser = { id: string; email: string; name: string; role: Role };

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // jwtVerify() checks exp via new Date() after cookies() resolves during Partial Prefetching.
  await io();
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const [user] = await db
    .select({ id: schema.adminUsers.id, email: schema.adminUsers.email, name: schema.adminUsers.name, role: schema.adminUsers.role })
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.id, session.uid), eq(schema.adminUsers.active, true)));
  return user ?? null;
});

/** For pages: redirects to login without a session, home without the permission. */
export async function verifySession(permission?: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (permission && !can(user.role, permission)) redirect("/admin/settings/home");
  return user;
}

/** For server actions and route handlers that return errors instead of redirecting. */
export async function getActor(permission?: Permission): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (permission && !can(user.role, permission)) return null;
  return user;
}

export async function createSession(uid: string): Promise<void> {
  const token = await signSession({ uid });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
