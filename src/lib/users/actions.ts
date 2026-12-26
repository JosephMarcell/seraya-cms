"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, schema } from "@/db";
import { invalid, UNAUTHORIZED, type ActionResult } from "@/lib/action-result";
import { logAudit } from "@/lib/audit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getActor } from "@/lib/auth/session";
import { changeOwnPasswordSchema, createUserSchema, passwordSchema, updateUserSchema } from "./schema";

const FORBIDDEN: ActionResult = { ok: false, message: "Hanya admin yang bisa mengelola user." };

export async function createUser(input: unknown): Promise<ActionResult> {
  const actor = await getActor("users.manage");
  if (!actor) return (await getActor()) ? FORBIDDEN : UNAUTHORIZED;
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email, name, role, password } = parsed.data;

  const [exists] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).where(eq(schema.adminUsers.email, email));
  if (exists) return { ok: false, message: "Email sudah terdaftar.", fieldErrors: { email: "Sudah terdaftar" } };

  await db.insert(schema.adminUsers).values({ email, name, role, passwordHash: await hashPassword(password) });
  await logAudit(actor.id, "user.create", `Menambah user ${email} (${role})`);
  refresh();
  return { ok: true, message: `User ${name} dibuat. Bagikan password-nya secara aman.` };
}

export async function updateUser(id: string, input: unknown): Promise<ActionResult> {
  const actor = await getActor("users.manage");
  if (!actor) return (await getActor()) ? FORBIDDEN : UNAUTHORIZED;
  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const next = parsed.data;

  const [target] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  if (!target) return { ok: false, message: "User tidak ditemukan." };
  if (id === actor.id && !next.active) return { ok: false, message: "Kamu tidak bisa menonaktifkan akunmu sendiri." };

  // Never leave the site without an active admin.
  const losesAdmin = target.role === "admin" && target.active && (next.role !== "admin" || !next.active);
  if (losesAdmin) {
    const [{ n }] = await db
      .select({ n: count() })
      .from(schema.adminUsers)
      .where(and(eq(schema.adminUsers.role, "admin"), eq(schema.adminUsers.active, true), ne(schema.adminUsers.id, id)));
    if (n === 0) return { ok: false, message: "Harus ada minimal satu admin aktif." };
  }

  await db.update(schema.adminUsers).set(next).where(eq(schema.adminUsers.id, id));
  const changes = [
    target.name !== next.name && `nama → ${next.name}`,
    target.role !== next.role && `role → ${next.role}`,
    target.active !== next.active && (next.active ? "diaktifkan" : "dinonaktifkan"),
  ].filter(Boolean);
  if (changes.length) await logAudit(actor.id, "user.update", `${target.email}: ${changes.join(", ")}`);
  refresh();
  return { ok: true, message: "User diperbarui." };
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
  if (!target) return { ok: false, message: "User tidak ditemukan." };
  await logAudit(actor.id, "user.password", `Reset password ${target.email}`);
  return { ok: true, message: "Password diganti. Bagikan secara aman." };
}

export async function changeOwnPassword(input: unknown): Promise<ActionResult> {
  const actor = await getActor();
  if (!actor) return UNAUTHORIZED;
  const parsed = changeOwnPasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const [row] = await db.select({ hash: schema.adminUsers.passwordHash }).from(schema.adminUsers).where(eq(schema.adminUsers.id, actor.id));
  if (!row || !(await verifyPassword(parsed.data.current, row.hash))) {
    return { ok: false, message: "Password lama salah.", fieldErrors: { current: "Password lama salah" } };
  }
  await db
    .update(schema.adminUsers)
    .set({ passwordHash: await hashPassword(parsed.data.password) })
    .where(eq(schema.adminUsers.id, actor.id));
  await logAudit(actor.id, "user.password", "Mengganti password sendiri");
  return { ok: true, message: "Password berhasil diganti." };
}
