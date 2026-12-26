import "server-only";
import { db, schema } from "@/db";

/** Records an admin action. Never throws: a failed log must not fail the action itself. */
export async function logAudit(userId: string | null, action: string, summary: string): Promise<void> {
  try {
    await db.insert(schema.auditLog).values({ userId, action, summary: summary.slice(0, 300) });
  } catch (error) {
    console.error("[audit] failed to record", action, error);
  }
}
