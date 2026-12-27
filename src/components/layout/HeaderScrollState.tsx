"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Sets data-scrolled on the parent <header> once the page scrolls, and data-solid-route off home. */
export function HeaderScrollState() {
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "/preview";

  useIsomorphicLayoutEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    header.toggleAttribute("data-solid-route", !isHome);
    if (!isHome) {
      header.removeAttribute("data-scrolled");
      return;
    }
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
    update();
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, [isHome]);

  return <span ref={ref} hidden />;
}
