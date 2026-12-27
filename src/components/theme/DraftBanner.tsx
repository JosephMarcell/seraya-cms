import Link from "next/link";
import { PreviewBridge } from "./PreviewBridge";

/** Shown only on /preview routes. Hidden inside the admin's preview iframe. */
export function DraftBanner() {
  return (
    <>
      <PreviewBridge />
      <div
        role="status"
        className="sticky top-0 z-50 flex items-center justify-center gap-4 bg-accent px-4 py-2 text-small font-medium text-ink draft-banner"
      >
        <span>Draft preview — not published yet</span>
        <Link href="/" data-preview-escape className="underline underline-offset-4">
          View live website
        </Link>
      </div>
    </>
  );
}
