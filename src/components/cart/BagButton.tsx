"use client";

import Link from "next/link";
import { BagIcon } from "@/components/icons";
import { useCart } from "./CartProvider";

/** No bag page yet: the icon links home and shows the item count. */
export function BagButton({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <Link
      href="/"
      aria-label={count > 0 ? `Shopping bag, ${count} ${count === 1 ? "item" : "items"}` : "Shopping bag"}
      className={`relative ${className}`}
    >
      <BagIcon />
      {count > 0 && (
        <span className="absolute top-2 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-medium text-white tabular-nums">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
