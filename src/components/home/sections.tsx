import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { InfiniteCarousel } from "@/components/layout/ui/InfiniteCarousel";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail, RailItem } from "@/components/product/ProductRail";
import { RichText } from "@/components/ui/RichText";
import { SmartImage } from "@/components/ui/SmartImage";
import { getCategories, getNewArrivals } from "@/lib/products/queries";
import type { BlockOf } from "@/lib/settings/schema";

/**
 * Home page blocks. Each renders only from its Master Setting block
 * (content / style / variant); see the registry in ./registry.tsx.
 */

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const ASPECT = { "3:4": "aspect-[3/4]", "4:5": "aspect-[4/5]", "1:1": "aspect-square" } as const;

// ─── Hero ───────────────────────────────────────────────────────────────────

const HERO_HEIGHT = {
  "70": "h-[70svh] min-h-[480px] lg:h-[70vh] lg:min-h-[600px]",
  "80": "h-[80svh] min-h-[520px] lg:h-[80vh] lg:min-h-[660px]",
  "88": "h-[88svh] min-h-[560px] lg:h-auto lg:min-h-[720px]",
  "100": "h-[100svh] min-h-[600px] lg:h-svh lg:min-h-[720px]",
} as const;

export function Hero({ block }: { block: BlockOf<"hero"> }) {
  const { content, style, variant } = block;

  const text = (
    <>
      {content.overline && <span className="text-overline font-medium uppercase opacity-85">{content.overline}</span>}
      <h1 className="font-display text-display-mobile text-balance sm:text-h1 lg:text-display">{content.headline}</h1>
      {content.subcopy && <p className="max-w-prose text-body-mobile text-pretty opacity-90 lg:text-body-lg">{content.subcopy}</p>}
    </>
  );

  if (variant === "split") {
    return (
      <section className="grid bg-canvas lg:min-h-[640px] lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden bg-secondary lg:order-last lg:aspect-auto">
          <SmartImage image={content.image} mobile={content.mobileImage} preload sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div className="flex flex-col items-start justify-center gap-5 px-4 py-12 text-ink lg:px-12 lg:py-24">
          {text}
          <Link
            href={content.cta.href}
            className={`inline-flex h-11 items-center justify-center bg-ink px-6 text-body font-medium text-white transition-colors duration-150 hover:bg-primary ${focusRing}`}
          >
            {content.cta.label}
          </Link>
        </div>
      </section>
    );
  }

  const shade = { "--hero-o": style.overlayOpacity, "--hero-o2": style.overlayOpacity * 0.45 } as React.CSSProperties;
  return (
    <section className={`group relative flex items-center justify-center overflow-hidden bg-secondary ${HERO_HEIGHT[style.height]}`}>
      <SmartImage
        image={content.image}
        mobile={content.mobileImage}
        preload
        sizes="100vw"
        className="brightness-115 transition-transform duration-600 ease-out motion-safe:lg:group-hover:scale-[1.03]"
      />
      <div
        style={shade}
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_center,rgba(28,26,23,var(--hero-o))_0%,rgba(28,26,23,var(--hero-o2))_60%,transparent_100%)] lg:bg-[radial-gradient(ellipse_48%_36%_at_center,rgba(28,26,23,var(--hero-o))_0%,rgba(28,26,23,var(--hero-o2))_60%,transparent_100%)]"
      />
      <div className="relative z-10 flex flex-col items-center gap-5 p-8 text-center text-white">
        {text}
        <Link
          href={content.cta.href}
          className={`inline-flex h-11 items-center justify-center bg-white px-6 text-body font-medium text-ink transition-colors duration-150 hover:bg-canvas ${focusRing}`}
        >
          {content.cta.label}
        </Link>
      </div>
    </section>
  );
}

// ─── Categories ─────────────────────────────────────────────────────────────

export async function Categories({ block }: { block: BlockOf<"categories"> }) {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  const tiles = categories.map((category) => (
    <Link
      key={category.id}
      href={`/shop/${category.slug}`}
      className={`group relative block w-full overflow-hidden bg-surface ${ASPECT[block.style.aspectRatio]} ${focusRing}`}
    >
      <SmartImage
        image={category.image}
        sizes="(min-width: 768px) 25vw, 50vw"
        loading={block.variant === "carousel" ? "eager" : undefined}
        className="transition-transform duration-600 ease-out motion-safe:lg:group-hover:scale-[1.04]"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent" />
      <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between lg:right-6 lg:bottom-6 lg:left-6">
        <h2 className="text-small font-medium tracking-wide text-white">{category.label}</h2>
        <ArrowRightIcon
          size={18}
          className="text-white opacity-0 transition-all duration-150 -translate-x-2 lg:group-hover:translate-x-0 lg:group-hover:opacity-100"
        />
      </div>
    </Link>
  ));

  if (block.variant === "grid") {
    return (
      <section aria-label={block.content.label} className="grid grid-cols-2 md:grid-cols-4">
        {tiles}
      </section>
    );
  }
  return <InfiniteCarousel label={block.content.label}>{tiles}</InfiniteCarousel>;
}

// ─── New arrivals ───────────────────────────────────────────────────────────

export async function NewArrivals({ block }: { block: BlockOf<"newArrivals"> }) {
  const { content, style, variant } = block;
  const products = await getNewArrivals(content);
  if (products.length === 0) return null;

  const action = content.viewAll.enabled && content.viewAll.href ? (
    <Link
      href={content.viewAll.href}
      className={`inline-flex items-center gap-1 text-small-mobile font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:text-primary lg:text-body ${focusRing}`}
    >
      {content.viewAll.label}
      <ArrowRightIcon size={18} />
    </Link>
  ) : undefined;

  if (variant === "grid") {
    return (
      <section id="new-arrivals" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-12 lg:py-24">
        <div className={`mb-6 flex gap-4 ${style.headerAlign === "center" ? "flex-col items-center text-center" : "items-baseline justify-between"}`}>
          <h2 className="font-display text-h2-mobile text-ink lg:text-h2">{content.title}</h2>
          {action}
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
          {products.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} stacked sizes="(min-width: 1024px) 25vw, 50vw" />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section id="new-arrivals" className="mx-auto max-w-[1440px] py-12 lg:px-12 lg:py-24">
      <ProductRail title={content.title} count={products.length} action={action} align={style.headerAlign}>
        {products.map((product, i) => (
          <RailItem key={product.slug} index={i} total={products.length}>
            <ProductCard product={product} />
          </RailItem>
        ))}
      </ProductRail>
    </section>
  );
}

// ─── Feature duo ────────────────────────────────────────────────────────────

export function FeatureDuo({ block }: { block: BlockOf<"featureDuo"> }) {
  const { content, style } = block;
  return (
    <section id="feature-duo" aria-label={content.label} className="grid w-full grid-cols-1 md:grid-cols-2">
      {content.cards.map((card) => (
        <div key={card.title} className={`group relative max-h-[820px] w-full overflow-hidden bg-secondary ${ASPECT[style.aspectRatio]}`}>
          <SmartImage
            image={card.image}
            mobile={card.mobileImage}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="transition-transform duration-600 ease-out motion-safe:lg:group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-ink" style={{ opacity: style.overlayOpacity }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center lg:p-8">
            <h2 className="font-display text-h1 text-white lg:text-display">{card.title}</h2>
            <Link
              href={card.cta.href}
              className={`inline-flex h-11 items-center justify-center rounded-full border border-white/25 bg-ink/45 px-6 text-body font-medium text-white backdrop-blur-md transition-colors duration-150 hover:bg-ink/60 ${focusRing}`}
            >
              {card.cta.label}
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}

// ─── Meet the weaver ────────────────────────────────────────────────────────

const WEAVER_TONE = {
  secondary: { section: "bg-secondary", dark: true },
  ink: { section: "bg-ink", dark: true },
  surface: { section: "bg-surface", dark: false },
} as const;

export function MeetTheWeaver({ block }: { block: BlockOf<"weaver"> }) {
  const { content, style, variant } = block;
  const tone = WEAVER_TONE[style.background];
  const t = tone.dark
    ? { overline: "text-white/80", heading: "text-white", body: "text-white/90", link: "text-white hover:text-accent", frame: "border-white/20 bg-white/10 text-white/60" }
    : { overline: "text-muted", heading: "text-ink", body: "text-ink/85", link: "text-ink hover:text-primary", frame: "border-line bg-canvas text-muted" };
  const imageRight = variant === "image-right";

  return (
    <section id="weavers" aria-label={content.overline || "Meet the Weaver"} className={`w-full py-12 lg:py-24 ${tone.section}`}>
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 lg:grid-cols-12 lg:px-12">
        {content.image ? (
          <div className={`relative aspect-[3/4] overflow-hidden lg:col-span-5 ${imageRight ? "lg:order-last" : ""}`}>
            <SmartImage image={content.image} sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        ) : (
          <div className={`flex aspect-[3/4] flex-col items-center justify-center gap-2 border lg:col-span-5 ${t.frame} ${imageRight ? "lg:order-last" : ""}`}>
            <span className="text-overline tracking-[0.14em] uppercase">Weaver Portrait Placeholder</span>
          </div>
        )}
        <div className={`flex flex-col gap-4 lg:col-span-7 ${imageRight ? "lg:pr-8" : "lg:pl-8"}`}>
          {content.overline && <span className={`text-overline font-medium uppercase ${t.overline}`}>{content.overline}</span>}
          <h2 className={`font-display text-h1-mobile text-balance lg:text-h1 ${t.heading}`}>{content.quote}</h2>
          {content.body && <RichText text={content.body} className={`max-w-prose text-body-mobile lg:text-body ${t.body}`} linkClassName={`underline underline-offset-4 ${t.link}`} />}
          {content.link && (
            <div className="pt-2">
              <Link href={content.link.href} className={`inline-flex items-center gap-1 text-body font-medium underline underline-offset-4 ${t.link} ${focusRing}`}>
                {content.link.label}
                <ArrowRightIcon size={18} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Gift card ──────────────────────────────────────────────────────────────

export function GiftCard({ block }: { block: BlockOf<"giftCard"> }) {
  const { content, variant } = block;
  return (
    <section
      id="gift-card"
      aria-label={content.title}
      className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-12 lg:grid-cols-2 lg:gap-12 lg:px-12 lg:py-24"
    >
      <div className="flex flex-col items-start gap-6">
        <h2 className="font-display text-h1-mobile text-ink lg:text-h1">{content.title}</h2>
        {content.body && <p className="max-w-prose text-body-mobile text-muted lg:text-body">{content.body}</p>}
        <Link
          href={content.cta.href}
          className={`inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-body font-medium text-white transition-colors duration-150 hover:bg-primary ${focusRing}`}
        >
          {content.cta.label}
        </Link>
      </div>
      <div className={`relative aspect-[4/3] w-full overflow-hidden bg-surface ${variant === "image-left" ? "lg:order-first" : ""}`}>
        <SmartImage image={content.image} sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
    </section>
  );
}
