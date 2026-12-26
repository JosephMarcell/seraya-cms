"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { CloseIcon, MenuIcon } from "@/components/icons";
import type { LinkField, SiteSettings } from "@/lib/settings/schema";

export function MobileMenu({ brand, links, tagline }: { brand: SiteSettings["global"]["brand"]; links: LinkField[]; tagline: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      // Keep focus inside the drawer.
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="-ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
      >
        <MenuIcon />
      </button>

      {open &&
        createPortal(
          <div id="mobile-menu" className="fixed inset-0 z-50 flex lg:hidden">
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="flex h-full w-[85vw] max-w-[320px] flex-col justify-between bg-canvas p-6 text-ink shadow-[0_8px_24px_rgb(28_26_23/0.10)]"
            >
              <div>
                <div className="mb-8 flex items-center justify-between">
                  <BrandLogo brand={brand} align="left" className={brand.logo ? "h-6 w-32" : "h-[18px] w-auto"} />
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close menu"
                    onClick={close}
                    className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <CloseIcon />
                  </button>
                </div>
                <nav aria-label="Mobile" className="flex flex-col gap-4">
                  {links.map((link) => (
                    <Link key={link.label} href={link.href} onClick={close} className="font-display text-h2-mobile text-ink">
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
              {tagline && <span className="text-small-mobile text-muted">{tagline}</span>}
            </div>
            <button type="button" aria-label="Close menu" tabIndex={-1} onClick={close} className="flex-1 bg-ink/40" />
          </div>,
          // Portal: the header may override colour tokens (transparent over hero); the drawer must not inherit them.
          document.body,
        )}
    </>
  );
}
