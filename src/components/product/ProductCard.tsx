import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products/types";
import { objectPosition } from "@/components/ui/SmartImage";
import { formatPrice } from "@/lib/format";

export const PRODUCT_CARD_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 40vw, 74vw";

export function ProductCard({
  product,
  stacked = false,
  sizes = PRODUCT_CARD_SIZES,
  hrefPrefix = "",
}: {
  product: Product;
  /** Stack name above price below md, for narrow grid columns. */
  stacked?: boolean;
  sizes?: string;
  hrefPrefix?: string;
}) {
  const [main, hover] = product.images;
  const href = `${hrefPrefix}/products/${product.slug}`;
  return (
    <article className="group flex flex-col">
      <Link
        href={href}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image
          src={main.src}
          alt={main.alt}
          fill
          sizes={sizes}
          className="object-cover transition-opacity duration-250 ease-out lg:group-hover:opacity-0"
          style={{ objectPosition: objectPosition(main.focalPoint) }}
        />
        {hover && (
          <Image
            src={hover.src}
            alt=""
            fill
            sizes={sizes}
            className="hidden object-cover opacity-0 transition-opacity duration-250 ease-out lg:block lg:group-hover:opacity-100"
            style={{ objectPosition: objectPosition(hover.focalPoint) }}
          />
        )}
        <span className="sr-only">{product.name}</span>
      </Link>
      <div className={`mt-3 flex justify-between gap-2 ${stacked ? "flex-col gap-0.5 md:flex-row md:items-baseline md:gap-2" : "items-baseline"}`}>
        <h3 className="truncate text-body-mobile font-medium text-ink lg:text-body">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <span className="text-body-mobile font-medium whitespace-nowrap text-ink tabular-nums lg:text-body">
          {formatPrice(product.price)}
        </span>
      </div>
    </article>
  );
}
