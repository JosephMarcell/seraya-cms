import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { SiteSettings } from "@/lib/settings/schema";
import { NewsletterForm } from "./NewsletterForm";

export function SiteFooter({
  brand,
  footer,
}: {
  brand: SiteSettings["global"]["brand"];
  footer: SiteSettings["global"]["footer"];
}) {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-8 px-4 py-8 lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-12">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-4">
          <Link
            href="/"
            aria-label={`${brand.name} — home`}
            className="w-fit rounded-sm text-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <BrandLogo brand={brand} inverse align="left" className={brand.logo ? "h-8 w-44" : "h-6 w-auto"} />
          </Link>
          {footer.blurb && <p className="max-w-xs text-small text-white/75">{footer.blurb}</p>}
        </div>

        {footer.columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-2 lg:col-span-2">
            <span className="text-overline font-medium uppercase text-white/60">{column.title}</span>
            {column.links.map((link) =>
              link.href ? (
                <Link key={link.label} href={link.href} className="text-small text-white/85 hover:text-white">
                  {link.label}
                </Link>
              ) : (
                <span key={link.label} className="text-small text-white/85">
                  {link.label}
                </span>
              ),
            )}
          </div>
        ))}

        {footer.newsletter.enabled && (
          <div className="col-span-2 flex flex-col gap-2 lg:col-span-4">
            <span className="text-overline font-medium uppercase text-white/60">{footer.newsletter.title}</span>
            <NewsletterForm
              placeholder={footer.newsletter.placeholder}
              buttonLabel={footer.newsletter.buttonLabel}
              successMessage={footer.newsletter.successMessage}
            />
          </div>
        )}
      </div>

      {footer.copyright && (
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-4 text-small text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-12">
            <span>{footer.copyright}</span>
          </div>
        </div>
      )}
    </footer>
  );
}
