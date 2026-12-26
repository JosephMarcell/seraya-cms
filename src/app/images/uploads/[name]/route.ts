import { readFile } from "node:fs/promises";
import path from "node:path";

const SAFE_NAME = /^[a-z0-9-]+-[a-f0-9]{8}\.(jpg|jpeg|png|webp|avif)$/i;

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

/** Serves locally uploaded images from ./uploads without touching public/. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }): Promise<Response> {
  const { name } = await params;
  const match = SAFE_NAME.exec(name);
  if (!match) {
    return new Response("Not found", { status: 404 });
  }
  const mime = MIME_BY_EXT[match[1].toLowerCase()];
  try {
    const bytes = await readFile(path.join(process.cwd(), "uploads", name));
    return new Response(bytes, {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response("Not found", { status: 404 });
    }
    throw error;
  }
}
