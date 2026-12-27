import { Suspense } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { BagButton } from "@/components/cart/BagButton";
import { SearchIcon, UserIcon } from "@/components/icons";
import type { SiteSettings } from "@/lib/settings/schema";
import { HeaderScrollState } from "./HeaderScrollState";
import { MobileMenu } from "./MobileMenu";

const iconButtonBase =
  "h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const iconButton = `inline-flex ${iconButtonBase}`;

export function SiteHeader({
  brand,
  header,
}: {
  brand: SiteSettings["global"]["brand"];
  header: SiteSettings["global"]["header"];
}) {
  return (
    <header
      data-overlay={header.transparentOverHero || undefined}
      className={`${header.sticky ? "sticky top-0" : "relative"} z-40 h-14 border-b border-line bg-white text-ink transition-[background-color,border-color,color] duration-200 lg:h-[72px]`}
    >
      {header.transparentOverHero && (
        <Suspense fallback={null}>
          <HeaderScrollState />
        </Suspense>
      )}
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 lg:px-12">
        <div className="flex items-center">
          <MobileMenu brand={brand} links={header.navLinks} tagline={header.mobileTagline} />
          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {header.navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-body font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          aria-label={`${brand.name} — home`}
          className="inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          {brand.logo ? (
            <>
              <BrandLogo brand={brand} preload className="header-logo-solid h-[22px] w-32 sm:h-7 sm:w-40 lg:h-8 lg:w-44" />
              {header.transparentOverHero && <BrandLogo brand={brand} inverse className="header-logo-overlay hidden h-[22px] w-32 sm:h-7 sm:w-40 lg:h-8 lg:w-44" />}
            </>
          ) : (
            <BrandLogo brand={brand} className="h-[18px] w-auto sm:h-[22px] lg:h-6" />
          )}
        </Link>

        <div className="-mr-2 flex items-center justify-end gap-1 lg:mr-0">
          {/* Search and account pages are not built yet: the icons go home for now. */}
          {header.showSearch && (
            <Link href="/" aria-label="Search" className={iconButton}>
              <SearchIcon />
            </Link>
          )}
          {header.showAccount && (
            <Link href="/" aria-label="Account" className={`hidden lg:inline-flex ${iconButtonBase}`}>
              <UserIcon />
            </Link>
          )}
          <BagButton className={iconButton} />
        </div>
      </div>
    </header>
  );
}
