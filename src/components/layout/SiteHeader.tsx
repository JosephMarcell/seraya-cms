import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { BagButton } from "@/components/cart/BagButton";
import { SearchIcon, UserIcon } from "@/components/icons";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "./nav";

const iconButtonBase =
  "h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric";
const iconButton = `inline-flex ${iconButtonBase}`;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-line bg-white text-ink lg:h-[72px]">
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 lg:px-12">
        <div className="flex items-center">
          <MobileMenu />
          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-body font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          aria-label="Seraya — home"
          className="inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric focus-visible:ring-offset-2"
        >
          <Wordmark title="Seraya" className="h-[18px] w-auto sm:h-[22px] lg:h-6" />
        </Link>

        <div className="-mr-2 flex items-center justify-end gap-1 lg:mr-0">
          {/* Search and account pages are not built yet: the icons go home for now. */}
          <Link href="/" aria-label="Search" className={iconButton}>
            <SearchIcon />
          </Link>
          <Link href="/" aria-label="Account" className={`hidden lg:inline-flex ${iconButtonBase}`}>
            <UserIcon />
          </Link>
          <BagButton className={iconButton} />
        </div>
      </div>
    </header>
  );
}
