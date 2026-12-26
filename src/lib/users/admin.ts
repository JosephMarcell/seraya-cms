import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { verifySession } from "@/lib/auth/session";

export async function listUsers() {
  await verifySession("users.manage");
  return db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      role: schema.adminUsers.role,
      active: schema.adminUsers.active,
      lastLoginAt: schema.adminUsers.lastLoginAt,
    })
    .from(schema.adminUsers)
    .orderBy(desc(schema.adminUsers.active), asc(schema.adminUsers.name));
}

export async function listAudit(limit = 200) {
  await verifySession("audit.view");
  return db
    .select({
      id: schema.auditLog.id,
      action: schema.auditLog.action,
      summary: schema.auditLog.summary,
      createdAt: schema.auditLog.createdAt,
      userName: schema.adminUsers.name,
    })
    .from(schema.auditLog)
    .leftJoin(schema.adminUsers, eq(schema.auditLog.userId, schema.adminUsers.id))
    .orderBy(desc(schema.auditLog.createdAt))
    .limit(limit);
}
