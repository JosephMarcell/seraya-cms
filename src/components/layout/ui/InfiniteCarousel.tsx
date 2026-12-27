"use client";

import { Children, useEffect, useState, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

const MIN_SLIDES = 8; // twice the slides visible on desktop
const REDUCED_MOTION ="(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

/**
 * Looping Embla carousel: 2 slides visible on mobile, 4 from md up.
 * Autoplays every few seconds, pauses while hovered or focused, and resumes
 * after the user drags or uses the arrows. Autoplay is off for reduced motion.
 * Arrows are white and only appear on hover (or keyboard focus); touch users swipe.
 */
export function InfiniteCarousel({
  label,
  children,
  delay = 4000,
}: {
  label: string;
  children: React.ReactNode;
  delay?: number;
}) {
  const slides = Children.toArray(children);
  const n = slides.length;
  // Embla can only loop (and autoplay) when the slides overflow the viewport, so a
  // short list (e.g. 4 categories with 4 visible) is repeated to at least MIN_SLIDES.
  const copies = n === 0 ? 0 : Math.ceil(MIN_SLIDES / n);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start", duration: 30 }, [
    Autoplay({ delay, active: !reducedMotion, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true }),
  ]);
  const [inView, setInView] = useState<number[]>([]);

  useEffect(() => {
    if (!emblaApi) return;
    const update = () => setInView(emblaApi.slidesInView());
    update();
    emblaApi.on("slidesInView", update).on("reInit", update);
    return () => {
      emblaApi.off("slidesInView", update).off("reInit", update);
    };
  }, [emblaApi]);

  const arrow =
    "pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_8px_24px_rgb(28_26_23/0.10)] opacity-0 transition-opacity duration-250 ease-out group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <section aria-label={label} aria-roledescription="carousel" className="group/carousel relative w-full overflow-clip">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex touch-pan-y select-none">
          {Array.from({ length: copies }, () => slides).flat().map((slide, position) => {
            const i = position % n;
            // Before Embla mounts, expose only the first copy so SSR markup stays reachable once.
            const onScreen = inView.length === 0 ? position < n : inView.includes(position);
            return (
              <div
                key={position}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                aria-hidden={!onScreen}
                inert={!onScreen}
                className="min-w-0 shrink-0 grow-0 basis-1/2 md:basis-1/4"
              >
                {slide}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center lg:left-6">
        <button type="button" aria-label="Previous category" onClick={() => emblaApi?.scrollPrev()} className={arrow}>
          <ChevronLeftIcon size={20} />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center lg:right-6">
        <button type="button" aria-label="Next category" onClick={() => emblaApi?.scrollNext()} className={arrow}>
          <ChevronRightIcon size={20} />
        </button>
      </div>
    </section>
  );
}
