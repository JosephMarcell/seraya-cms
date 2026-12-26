"use client";

import { useEffect, useRef } from "react";

/** Sets data-scrolled on the parent <header> once the page scrolls, so an overlay header turns solid. */
export function HeaderScrollState() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return <span ref={ref} hidden />;
}
