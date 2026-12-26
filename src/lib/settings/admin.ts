import "server-only";
import { desc, eq, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cache } from "react";
import { db, schema } from "@/db";
import { verifySession, type CurrentUser } from "@/lib/auth/session";
import { DEFAULT_SETTINGS } from "./defaults";
import { describeChanges } from "./diff";
import { normalizeSettings } from "./normalize";
import type { SiteSettings } from "./schema";

export interface AdminSettingsState {
  user: CurrentUser;
  /** What the editor is working on: the draft, or a copy of published when there is none yet. */
  working: SiteSettings;
  /** What is on the website right now. */
  live: SiteSettings;
  /** True when the draft differs from what is live. */
  unpublished: boolean;
  /** Changes since the last publish, e.g. ["Home: Hero"]. */
  pendingChanges: string[];
  /** Bumps when the draft is replaced wholesale (discard / restore), so open forms remount. */
  revision: number;
  draftUpdatedAt: Date | null;
  draftUpdatedBy: string | null;
  publishedAt: Date | null;
  publishedBy: string | null;
}

const editor = alias(schema.adminUsers, "editor");
const publisher = alias(schema.adminUsers, "publisher");

/** Uncached read for the admin (deduped per request). Callers must be behind a Suspense boundary. */
export const getAdminSettings = cache(async (): Promise<AdminSettingsState> => {
  const user = await verifySession();
  const rows = await db
    .select({ row: schema.siteSettings, editorName: editor.name, publisherName: publisher.name })
    .from(schema.siteSettings)
    .leftJoin(editor, eq(schema.siteSettings.updatedBy, editor.id))
    .leftJoin(publisher, eq(schema.siteSettings.publishedBy, publisher.id))
    .where(inArray(schema.siteSettings.status, ["draft", "published"]));
  const draft = rows.find((r) => r.row.status === "draft");
  const published = rows.find((r) => r.row.status === "published");
  const live = published ? normalizeSettings(published.row.data) : DEFAULT_SETTINGS;
  const working = draft ? normalizeSettings(draft.row.data) : live;
  const pendingChanges = draft ? describeChanges(live, working) : [];
  return {
    user,
    working,
    live,
    unpublished: pendingChanges.length > 0,
    pendingChanges,
    revision: draft?.row.revision ?? 0,
    draftUpdatedAt: draft?.row.updatedAt ?? null,
    draftUpdatedBy: draft?.editorName ?? null,
    publishedAt: published?.row.publishedAt ?? null,
    publishedBy: published?.publisherName ?? null,
  };
});

export interface VersionEntry {
  id: number;
  live: boolean;
  publishedAt: Date | null;
  publishedBy: string | null;
  changes: string[];
}

/** Published history, newest first, each with what changed compared to the version before it. */
export async function listVersions(): Promise<VersionEntry[]> {
  await verifySession();
  const rows = await db
    .select({ row: schema.siteSettings, publisherName: publisher.name })
    .from(schema.siteSettings)
    .leftJoin(publisher, eq(schema.siteSettings.publishedBy, publisher.id))
    .where(inArray(schema.siteSettings.status, ["published", "archived"]))
    .orderBy(desc(schema.siteSettings.publishedAt), desc(schema.siteSettings.id));
  const docs = rows.map((r) => normalizeSettings(r.row.data));
  return rows.map((r, i) => ({
    id: r.row.id,
    live: r.row.status === "published",
    publishedAt: r.row.publishedAt,
    publishedBy: r.publisherName,
    changes: describeChanges(docs[i + 1] ?? null, docs[i]),
  }));
}
