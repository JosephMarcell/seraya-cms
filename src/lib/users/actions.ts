"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, schema } from "@/db";
import { invalid, UNAUTHORIZED, type ActionResult } from "@/lib/action-result";
import { logAudit } from "@/lib/audit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getActor } from "@/lib/auth/session";
import { changeOwnPasswordSchema, createUserSchema, passwordSchema, updateUserSchema } from "./schema";

const FORBIDDEN: ActionResult = { ok: false, message: "Only admins can manage users." };

export async function createUser(input: unknown): Promise<ActionResult> {
  const actor = await getActor("users.manage");
  if (!actor) return (await getActor()) ? FORBIDDEN : UNAUTHORIZED;
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email, name, role, password } = parsed.data;

  const [exists] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).where(eq(schema.adminUsers.email, email));
  if (exists) return { ok: false, message: "Email is already registered.", fieldErrors: { email: "Already registered" } };

  await db.insert(schema.adminUsers).values({ email, name, role, passwordHash: await hashPassword(password) });
  await logAudit(actor.id, "user.create", `Created user ${email} (${role})`);
  refresh();
  return { ok: true, message: `User ${name} created. Share the password securely.` };
}

export async function updateUser(id: string, input: unknown): Promise<ActionResult> {
  const actor = await getActor("users.manage");
  if (!actor) return (await getActor()) ? FORBIDDEN : UNAUTHORIZED;
  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const next = parsed.data;

  const [target] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  if (!target) return { ok: false, message: "User not found." };
  if (id === actor.id && !next.active) return { ok: false, message: "You cannot deactivate your own account." };

  // Never leave the site without an active admin.
  const losesAdmin = target.role === "admin" && target.active && (next.role !== "admin" || !next.active);
  if (losesAdmin) {
    const [{ n }] = await db
      .select({ n: count() })
      .from(schema.adminUsers)
      .where(and(eq(schema.adminUsers.role, "admin"), eq(schema.adminUsers.active, true), ne(schema.adminUsers.id, id)));
    if (n === 0) return { ok: false, message: "At least one active admin is required." };
  }

  await db.update(schema.adminUsers).set(next).where(eq(schema.adminUsers.id, id));
  const changes = [
    target.name !== next.name && `name → ${next.name}`,
    target.role !== next.role && `role → ${next.role}`,
    target.active !== next.active && (next.active ? "activated" : "deactivated"),
  ].filter(Boolean);
  if (changes.length) await logAudit(actor.id, "user.update", `${target.email}: ${changes.join(", ")}`);
  refresh();
  return { ok: true, message: "User updated." };
}

export async function resetUserPassword(id: string, input: unknown): Promise<ActionResult> {
  const actor = await getActor("users.manage");
  if (!actor) return (await getActor()) ? FORBIDDEN : UNAUTHORIZED;
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const [target] = await db
    .update(schema.adminUsers)
    .set({ passwordHash: await hashPassword(parsed.data.password) })
    .where(eq(schema.adminUsers.id, id))
    .returning({ email: schema.adminUsers.email });
  if (!target) return { ok: false, message: "User not found." };
  await logAudit(actor.id, "user.password", `Reset password for ${target.email}`);
  return { ok: true, message: "Password updated. Share it securely." };
}

export async function changeOwnPassword(input: unknown): Promise<ActionResult> {
  const actor = await getActor();
  if (!actor) return UNAUTHORIZED;
  const parsed = changeOwnPasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const [row] = await db.select({ hash: schema.adminUsers.passwordHash }).from(schema.adminUsers).where(eq(schema.adminUsers.id, actor.id));
  if (!row || !(await verifyPassword(parsed.data.current, row.hash))) {
    return { ok: false, message: "Current password is incorrect.", fieldErrors: { current: "Current password is incorrect" } };
  }
  await db
    .update(schema.adminUsers)
    .set({ passwordHash: await hashPassword(parsed.data.password) })
    .where(eq(schema.adminUsers.id, actor.id));
  await logAudit(actor.id, "user.password", "Changed own password");
  return { ok: true, message: "Password changed successfully." };
}
