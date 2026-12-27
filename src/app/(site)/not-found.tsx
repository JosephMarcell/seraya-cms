import Link from "next/link";

export default function SiteNotFound() {
  return (
    <section className="mx-auto flex max-w-[1440px] flex-col items-center justify-center px-4 py-24 text-center lg:px-12 lg:py-32">
      <span className="text-overline font-medium uppercase text-muted">404 · Page Not Found</span>
      <h1 className="mt-3 font-display text-h1-mobile text-balance text-ink lg:text-h1">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-4 max-w-md text-body-mobile text-pretty text-muted lg:text-body">
        The piece or page you&apos;re looking for may have moved or is no longer available.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center bg-ink px-6 text-small font-medium text-canvas transition-colors duration-150 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Browse all products
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center border border-line px-6 text-small font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
