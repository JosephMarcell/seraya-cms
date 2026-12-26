"use server";

import { and, desc, eq, gt, inArray, notInArray, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { db, schema } from "@/db";
import { invalid, UNAUTHORIZED, type ActionResult } from "@/lib/action-result";
import { logAudit } from "@/lib/audit";
import { getActor } from "@/lib/auth/session";
import { DEFAULT_SETTINGS } from "./defaults";
import { describeChanges } from "./diff";
import { normalizeSettings } from "./normalize";
import { SETTINGS_TAG } from "./queries";
import { isSettingsGroup, settingsGroups, siteSettingsSchema, type SiteSettings } from "./schema";

const HISTORY_LIMIT = 20;
const FORBIDDEN_PUBLISH: ActionResult = { ok: false, message: "Hanya admin yang bisa publish. Minta admin untuk mempublish draft." };

async function denied(permission: "settings.edit" | "settings.publish") {
  const actor = await getActor(permission);
  if (actor) return { actor, error: null };
  const loggedIn = await getActor();
  return { actor: null, error: loggedIn ? (permission === "settings.publish" ? FORBIDDEN_PUBLISH : UNAUTHORIZED) : UNAUTHORIZED };
}

async function loadRows() {
  const rows = await db
    .select()
    .from(schema.siteSettings)
    .where(inArray(schema.siteSettings.status, ["draft", "published"]));
  return { draft: rows.find((r) => r.status === "draft"), published: rows.find((r) => r.status === "published") };
}

/** Writes the single long-lived draft row. `replace` bumps the revision so open forms reload. */
async function writeDraft(data: SiteSettings, userId: string, replace: boolean): Promise<void> {
  const updated = await db
    .update(schema.siteSettings)
    .set({
      data,
      updatedBy: userId,
      updatedAt: new Date(),
      ...(replace ? { revision: sql`${schema.siteSettings.revision} + 1` } : {}),
    })
    .where(eq(schema.siteSettings.status, "draft"))
    .returning({ id: schema.siteSettings.id });
  if (updated.length === 0) {
    await db.insert(schema.siteSettings).values({ status: "draft", data, updatedBy: userId, revision: replace ? 1 : 0 });
  }
}

/** Audit edits at most once per group per user every 10 minutes, so autosave doesn't flood the log. */
async function auditEdit(userId: string, label: string) {
  const summary = `Mengubah draft: ${label}`;
  const since = new Date(Date.now() - 10 * 60 * 1000);
  const [recent] = await db
    .select({ id: schema.auditLog.id })
    .from(schema.auditLog)
    .where(and(eq(schema.auditLog.userId, userId), eq(schema.auditLog.summary, summary), gt(schema.auditLog.createdAt, since)))
    .limit(1);
  if (!recent) await logAudit(userId, "settings.edit", summary);
}

/**
 * Validates one admin form group and stores it in the draft. Called by
 * autosave as the editor types; nothing goes live until publish.
 */
export async function saveSettingsGroup(group: string, value: unknown): Promise<ActionResult> {
  const { actor, error } = await denied("settings.edit");
  if (!actor) return error;
  if (!isSettingsGroup(group)) return { ok: false, message: "Grup pengaturan tidak dikenal." };

  const def = settingsGroups[group];
  const parsed = def.schema.safeParse(value);
  if (!parsed.success) return invalid(parsed.error);

  const { draft, published } = await loadRows();
  const working = normalizeSettings((draft ?? published)?.data ?? DEFAULT_SETTINGS);
  // Each group's `set` is typed against its own schema; safe because `parsed` came from that schema.
  const next = (def.set as (s: SiteSettings, v: unknown) => SiteSettings)(working, parsed.data);
  const whole = siteSettingsSchema.safeParse(next);
  if (!whole.success) return invalid(whole.error);

  await writeDraft(whole.data, actor.id, false);
  await auditEdit(actor.id, def.label);
  refresh();
  return { ok: true, message: "Draft tersimpan." };
}

/** Copies the draft into a new published version, archives the previous one and expires the storefront cache. */
export async function publishSettings(): Promise<ActionResult> {
  const { actor, error } = await denied("settings.publish");
  if (!actor) return error;

  const { draft, published } = await loadRows();
  if (!draft) return { ok: false, message: "Tidak ada draft untuk dipublish." };
  const parsed = siteSettingsSchema.safeParse(draft.data);
  if (!parsed.success) return invalid(parsed.error);

  const live = published ? normalizeSettings(published.data) : null;
  const changes = describeChanges(live, parsed.data);
  if (live && changes.length === 0) return { ok: false, message: "Tidak ada perubahan untuk dipublish." };

  const now = new Date();
  // neon-http runs a batch as one transaction, so the site never sees zero or two published rows.
  await db.batch([
    db
      .update(schema.siteSettings)
      .set({ status: "archived", updatedAt: now })
      .where(eq(schema.siteSettings.status, "published")),
    db.insert(schema.siteSettings).values({
      status: "published",
      data: parsed.data,
      publishedAt: now,
      publishedBy: actor.id,
      updatedBy: draft.updatedBy,
    }),
  ]);

  // Keep the most recent archived versions for rollback.
  const keep = db
    .select({ id: schema.siteSettings.id })
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.status, "archived"))
    .orderBy(desc(schema.siteSettings.publishedAt))
    .limit(HISTORY_LIMIT);
  await db
    .delete(schema.siteSettings)
    .where(and(eq(schema.siteSettings.status, "archived"), notInArray(schema.siteSettings.id, keep)));

  updateTag(SETTINGS_TAG);
  await logAudit(actor.id, "settings.publish", `Publish: ${changes.join("; ")}`);
  return { ok: true, message: "Perubahan sudah live di website." };
}

/** Resets the draft to what is live. */
export async function discardDraft(): Promise<ActionResult> {
  const { actor, error } = await denied("settings.edit");
  if (!actor) return error;
  const { published } = await loadRows();
  await writeDraft(normalizeSettings(published?.data ?? DEFAULT_SETTINGS), actor.id, true);
  await logAudit(actor.id, "settings.discard", "Membuang draft, kembali ke versi live");
  refresh();
  return { ok: true, message: "Draft dibuang. Form kembali ke versi live." };
}

/** Loads an old published version into the draft. It goes live only after publish. */
export async function restoreVersion(id: number): Promise<ActionResult> {
  const { actor, error } = await denied("settings.edit");
  if (!actor) return error;
  const [row] = await db
    .select()
    .from(schema.siteSettings)
    .where(and(eq(schema.siteSettings.id, id), inArray(schema.siteSettings.status, ["published", "archived"])));
  if (!row) return { ok: false, message: "Versi tidak ditemukan." };

  await writeDraft(normalizeSettings(row.data), actor.id, true);
  const when = row.publishedAt?.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) ?? `#${row.id}`;
  await logAudit(actor.id, "settings.restore", `Memulihkan versi ${when} ke draft`);
  refresh();
  return { ok: true, message: "Versi lama dimuat ke draft. Cek preview, lalu Publish untuk mengembalikannya ke website." };
}
