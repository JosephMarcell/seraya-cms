import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { NewsletterForm } from "./NewsletterForm";

type FooterLink = { label: string; href?: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/#new-arrivals" },
      { label: "Small Bags", href: "/shop/small-bags" },
      { label: "Large Bags", href: "/shop/large-bags" },
    ],
  },
  {
    title: "Craft",
    links: [
      { label: "Our Weavers", href: "/#weavers" },
      { label: "Sungai Utik", href: "/#weavers" },
      // No care guide page yet.
      { label: "Care Guide" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-8 px-4 py-8 lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-12">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-4">
          <Link
            href="/"
            aria-label="Seraya — home"
            className="w-fit rounded-sm text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
          >
            <Wordmark className="h-6 w-auto" />
          </Link>
          <p className="max-w-xs text-small text-white/75">
            Hand-woven everyday bags crafted with Indigenous communities of the Borneo interior.
          </p>
        </div>

        {COLUMNS.map((column) => (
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

        <div className="col-span-2 flex flex-col gap-2 lg:col-span-4">
          <span className="text-overline font-medium uppercase text-white/60">Field Notes</span>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-4 text-small text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-12">
          <span>© 2026 Seraya. All rights reserved.</span>
          <span>Borneo Interior · Jakarta</span>
        </div>
      </div>
    </footer>
  );
}
