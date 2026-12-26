"use client";

import { Children, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

const DESKTOP = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getVisible = () => (window.matchMedia(DESKTOP).matches ? 4 : 2);
const getServerVisible = () => 2;

/**
 * Looping carousel: 2 slides visible on mobile, 4 from md up.
 * Slides are rendered three times; after sliding into the first or last copy
 * the track jumps back to the middle copy without animation, so it never ends.
 * Arrows are white and only appear on hover (or keyboard focus); touch users swipe.
 */
export function InfiniteCarousel({ label, children }: { label: string; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const visible = useSyncExternalStore(subscribe, getVisible, getServerVisible);

  const [index, setIndex] = useState(n); // first slide of the middle copy
  const [animate, setAnimate] = useState(true);
  const busy = useRef(false);
  const pointer = useRef<{ x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const go = useCallback((dir: 1 | -1) => {
    if (busy.current) return;
    busy.current = true;
    setAnimate(true);
    setIndex((i) => i + dir);
  }, []);

  const onTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (index >= 2 * n || index < n) {
      setAnimate(false);
      setIndex(index >= 2 * n ? index - n : index + n);
    } else {
      busy.current = false;
    }
  };

  // After a silent jump, wait for a paint before animating again.
  useEffect(() => {
    if (animate) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setAnimate(true);
        busy.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [animate]);

  const onPointerDown = (event: React.PointerEvent) => {
    pointer.current = { x: event.clientX, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (pointer.current && Math.abs(event.clientX - pointer.current.x) > 8) pointer.current.moved = true;
  };
  const onPointerUp = (event: React.PointerEvent) => {
    if (!pointer.current) return;
    const dx = event.clientX - pointer.current.x;
    suppressClick.current = pointer.current.moved;
    pointer.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };
  const onClickCapture = (event: React.MouseEvent) => {
    if (suppressClick.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClick.current = false;
    }
  };

  const arrow =
    "pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_8px_24px_rgb(28_26_23/0.10)] opacity-0 transition-opacity duration-250 ease-out group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric";

  return (
    <section aria-label={label} aria-roledescription="carousel" className="group/carousel relative w-full overflow-clip">
      <div
        className="flex touch-pan-y select-none [--visible:2] md:[--visible:4]"
        style={{
          transform: `translateX(calc(${index} * -100% / var(--visible)))`,
          transition: animate ? "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
        }}
        onTransitionEnd={onTransitionEnd}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (pointer.current = null)}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
      >
        {[0, 1, 2].flatMap((copy) =>
          slides.map((slide, i) => {
            const position = copy * n + i;
            const onScreen = position >= index && position < index + visible;
            return (
              <div
                key={`${copy}-${i}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                aria-hidden={!onScreen}
                inert={!onScreen}
                className="w-1/2 shrink-0 md:w-1/4"
              >
                {slide}
              </div>
            );
          }),
        )}
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center lg:left-6">
        <button type="button" aria-label="Previous category" onClick={() => go(-1)} className={arrow}>
          <ChevronLeftIcon size={20} />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center lg:right-6">
        <button type="button" aria-label="Next category" onClick={() => go(1)} className={arrow}>
          <ChevronRightIcon size={20} />
        </button>
      </div>
    </section>
  );
}
