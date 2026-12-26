"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

/**
 * Horizontal product rail.
 * Mobile: swipe with the next card peeking. Desktop: 4 cards visible, with
 * prev/next arrows only when there are more items than fit.
 */
export function ProductRail({
  title,
  action,
  count,
  align = "left",
  children,
}: {
  title: string;
  action?: React.ReactNode;
  count: number;
  align?: "left" | "center";
  children: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: count <= 4 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      setEdges({
        start: track.scrollLeft <= 1,
        end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1,
      });
    };
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };

  const arrowClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <div>
      <div className={`mb-6 flex gap-4 px-4 lg:px-0 ${align === "center" ? "flex-col items-center text-center" : "items-baseline justify-between"}`}>
        <h2 className="font-display text-h2-mobile text-ink lg:text-h2">{title}</h2>
        <div className="flex items-center gap-4">
          {action}
          {count > 4 && (
            <div className="hidden items-center gap-2 lg:flex">
              <button type="button" aria-label="Previous products" onClick={() => scrollByPage(-1)} disabled={edges.start} className={arrowClass}>
                <ChevronLeftIcon size={20} />
              </button>
              <button type="button" aria-label="Next products" onClick={() => scrollByPage(1)} disabled={edges.end} className={arrowClass}>
                <ChevronRightIcon size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 lg:scroll-px-0 lg:gap-6 lg:px-0"
      >
        {children}
      </div>
    </div>
  );
}

/** Wraps each card so the rail controls width and snapping. */
export function RailItem({ children, index, total }: { children: React.ReactNode; index: number; total: number }) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      className="w-[74vw] shrink-0 snap-start md:w-[calc((100%-2*12px)/2.4)] lg:w-[calc((100%-3*24px)/4)]"
    >
      {children}
    </div>
  );
}
