import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { ArrowRightIcon } from "@/components/icons";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail, RailItem } from "@/components/product/ProductRail";
import { InfiniteCarousel } from "@/components/ui/InfiniteCarousel";
import { CATEGORIES, getNewArrivals } from "@/data/products";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric";

export function Hero() {
  return (
    <section className="group relative flex h-[88svh] min-h-[560px] items-center justify-center overflow-hidden bg-forest lg:h-auto lg:min-h-[720px]">
      <Image
        src="/images/hero_alt_leaves_crisp.jpg"
        alt="Hand-woven terracotta and natural rattan Bunga Tote centered on broad tropical forest leaves in crisp morning sunlight"
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-center brightness-115 transition-transform duration-600 ease-out motion-safe:lg:group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_center,rgba(28,26,23,0.62)_0%,rgba(28,26,23,0.28)_60%,transparent_100%)] lg:bg-[radial-gradient(ellipse_48%_36%_at_center,rgba(28,26,23,0.62)_0%,rgba(28,26,23,0.28)_60%,transparent_100%)]" />
      <div className="relative z-10 flex flex-col items-center gap-5 p-8 text-center">
        <h1 className="font-display text-display-mobile text-balance text-white sm:text-h1 lg:text-display">
          Carry the forest.
        </h1>
        <Link
          href="#new-arrivals"
          className={`inline-flex h-11 items-center justify-center bg-white px-6 text-body font-medium text-ink transition-colors duration-150 hover:bg-cream ${focusRing}`}
        >
          Shop Now
        </Link>
      </div>
    </section>
  );
}

export function Categories() {
  return (
    <InfiniteCarousel label="Bag categories">
      {CATEGORIES.map((category) => (
        <Link
          key={category.id}
          href={`/shop/${category.slug}`}
          className={`group relative block aspect-[3/4] w-full overflow-hidden bg-sand ${focusRing}`}
        >
          <Image
            src={category.image.src}
            alt={category.image.alt}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-cover transition-transform duration-600 ease-out motion-safe:group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent" />
          <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between lg:right-6 lg:bottom-6 lg:left-6">
            <h2 className="text-small font-medium tracking-wide text-white">{category.label}</h2>
            <ArrowRightIcon
              size={18}
              className="text-white opacity-0 transition-all duration-150 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100"
            />
          </div>
        </Link>
      ))}
    </InfiniteCarousel>
  );
}

export function NewArrivals() {
  const products = getNewArrivals();
  return (
    <section id="new-arrivals" className="mx-auto max-w-[1440px] py-12 lg:px-12 lg:py-24">
      <ProductRail
        title="Discover New Arrivals"
        count={products.length}
        action={
          // No shop listing page yet: placeholder link.
          <Link
            href="#new-arrivals"
            className={`inline-flex items-center gap-1 text-small-mobile font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:text-terracotta lg:text-body ${focusRing}`}
          >
            View all
            <ArrowRightIcon size={18} />
          </Link>
        }
      >
        {products.map((product, i) => (
          <RailItem key={product.slug} index={i} total={products.length}>
            <ProductCard product={product} />
          </RailItem>
        ))}
      </ProductRail>
    </section>
  );
}

const FEATURES = [
  {
    title: "Small Bag",
    href: "/shop/small-bags",
    image: "/images/feature_small_bag_v2.jpg",
    alt: "Two feet in linen trousers and leather sandals on sunlit grass beside a small woven rattan sling bag",
  },
  {
    title: "Large Bag",
    href: "/shop/large-bags",
    image: "/images/feature_large_bag.jpg",
    alt: "Large woven bag lying on a green shrub, seen from directly above",
  },
];

export function FeatureDuo() {
  return (
    <section id="feature-duo" aria-label="Shop by size" className="grid w-full grid-cols-1 md:grid-cols-2">
      {FEATURES.map((feature) => (
        <div key={feature.title} className="group relative aspect-[4/5] max-h-[820px] w-full overflow-hidden bg-forest">
          <Image
            src={feature.image}
            alt={feature.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-600 ease-out motion-safe:lg:group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-ink/50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center lg:p-8">
            <h2 className="font-display text-h1 text-white lg:text-display">{feature.title}</h2>
            <Link
              href={feature.href}
              className={`inline-flex h-11 items-center justify-center rounded-full border border-white/25 bg-ink/45 px-6 text-body font-medium text-white backdrop-blur-md transition-colors duration-150 hover:bg-ink/60 ${focusRing}`}
            >
              Shop Now
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}

export function MeetTheWeaver() {
  return (
    <section id="weavers" aria-label="Meet the Weaver" className="w-full bg-forest py-12 text-white lg:py-24">
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 lg:grid-cols-12 lg:px-12">
        <div className="flex aspect-[3/4] flex-col items-center justify-center gap-2 border border-white/20 bg-white/10 text-white/60 lg:col-span-5">
          <span className="text-overline tracking-[0.14em] uppercase">Weaver Portrait Placeholder</span>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-7 lg:pl-8">
          <span className="text-overline font-medium uppercase text-white/80">Meet the Weaver</span>
          <h2 className="font-display text-h1-mobile text-balance text-white lg:text-h1">
            “Every bunga pattern remembers the river bend where we gathered the rattan.”
          </h2>
          <p className="max-w-prose text-body-mobile text-white/90 lg:text-body">
            Ibu Rinda leads a twelve-woman weaving collective in Sungai Utik, West Kalimantan. Each Bunga Tote takes nine
            days of harvesting, sun-drying, dyeing, and tight hand-plaiting.
          </p>
          <div className="pt-2">
            <Link
              href="/products/bunga-tote"
              className={`inline-flex items-center gap-1 text-body font-medium text-white underline underline-offset-4 hover:text-turmeric ${focusRing}`}
            >
              Read their story
              <ArrowRightIcon size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GiftCard() {
  return (
    <section
      id="gift-card"
      aria-label="Seraya Gift Card"
      className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-12 lg:grid-cols-2 lg:gap-12 lg:px-12 lg:py-24"
    >
      <div className="flex flex-col items-start gap-6">
        <h2 className="font-display text-h1-mobile text-ink lg:text-h1">The best kind of gift</h2>
        {/* No gift card checkout yet. */}
        <Link
          href="#gift-card"
          className={`inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-body font-medium text-white transition-colors duration-150 hover:bg-terracotta ${focusRing}`}
        >
          Get Gift Card
        </Link>
      </div>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
        <Image
          src="/images/seraya_gift_card_blank.jpg"
          alt="Seraya gift card in textured forest green cardstock with an embossed weave border"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
          <Wordmark title="" className="h-5 w-auto text-cream lg:h-6" />
          <span className="text-overline tracking-[0.22em] text-cream/90 uppercase">Gift Card</span>
        </div>
      </div>
    </section>
  );
}
