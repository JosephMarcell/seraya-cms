"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { objectPosition } from "@/components/ui/SmartImage";
import type { ProductImage } from "@/lib/products/types";

/**
 * Mobile: edge-to-edge swipe gallery with dots.
 * Desktop: the same images stacked vertically in the left 7 columns.
 */
export function ProductGallery({ images }: { images: ProductImage[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  const goTo = (index: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  return (
    <section aria-label="Product gallery" className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto bg-surface lg:flex-col lg:gap-2 lg:overflow-visible lg:bg-transparent"
      >
        {images.map((image, i) => (
          <div key={image.src} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-surface">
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
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1 lg:hidden">
        {images.map((image, i) => (
          <button
            key={image.src}
            type="button"
            aria-label={`Show image ${i + 1} of ${images.length}`}
            aria-current={i === active}
            onClick={() => goTo(i)}
            className="flex h-6 w-6 items-center justify-center"
          >
            <span className={`h-2 w-2 rounded-full transition-colors duration-150 ${i === active ? "bg-ink" : "bg-ink/25"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
