import Image from "next/image";
import { objectPosition } from "@/components/ui/SmartImage";
import type { ProductImage } from "@/lib/products/types";

/**
 * Mobile: sticky vertical card stack (each photo glides over the previous one above the sticky buy panel).
 * Desktop: the same images stacked vertically in the left 7 columns alongside the sticky details column.
 */
export function ProductGallery({
  images,
  headerSticky = true,
}: {
  images: ProductImage[];
  headerSticky?: boolean;
}) {
  if (images.length === 0) return null;

  const stickyTop = headerSticky ? "sticky top-14 lg:relative lg:top-auto" : "sticky top-0 lg:relative lg:top-auto";
  const showCounter = images.length > 1;

  return (
    <section aria-label="Product gallery" className="relative isolate">
      <div className="flex flex-col lg:gap-2">
        {images.map((image, i) => (
          <div
            key={image.src}
            style={{ zIndex: i + 1 }}
            className={`${stickyTop} aspect-[4/5] max-h-[calc(100svh-15rem)] w-full overflow-hidden bg-surface lg:max-h-none ${
              i > 0 ? "shadow-[0_-12px_32px_rgb(28_26_23/0.16)] lg:shadow-none" : ""
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : undefined}
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
              style={{ objectPosition: objectPosition(image.focalPoint) }}
            />
            {showCounter && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 rounded-full bg-ink/65 px-2.5 py-1 text-[11px] font-medium tracking-wider text-white tabular-nums backdrop-blur-xs lg:hidden"
              >
                {String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
