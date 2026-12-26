import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getActor } from "@/lib/auth/session";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

/** Reports which upload backend is active for the authenticated admin client. */
export async function GET(): Promise<NextResponse> {
  if (!(await getActor())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const mode = process.env.BLOB_READ_WRITE_TOKEN ? "blob" : process.env.VERCEL ? "unconfigured" : "local";
  return NextResponse.json({ mode });
}

/**
 * Handles both local dev multipart uploads (written to ./uploads and served via
 * /images/uploads/[name]) and Vercel Blob client-token handshakes.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (request.headers.get("content-type")?.includes("multipart/form-data")) {
    if (!(await getActor())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ error: "Upload belum dikonfigurasi (BLOB_READ_WRITE_TOKEN kosong)." }, { status: 503 });
    }
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Format gambar harus JPG, PNG, WebP, atau AVIF." }, { status: 400 });
    }
    if (file.size <= 0) {
      return NextResponse.json({ error: "File gambar kosong." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 8 MB." }, { status: 400 });
    }

    const base =
      file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
        .replace(/-+$/, "") || "image";
    const filename = `${base}-${crypto.randomUUID().slice(0, 8)}${MIME_EXT[file.type]}`;
    const uploadsDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url: `/images/uploads/${filename}` });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Upload belum dikonfigurasi (BLOB_READ_WRITE_TOKEN kosong)." }, { status: 503 });
  }
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await getActor())) throw new Error("Unauthorized");
        if (!pathname.startsWith("seraya/")) throw new Error("Invalid path");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload gagal";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
