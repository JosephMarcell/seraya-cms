"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { CheckIcon, MinusIcon, PlusIcon } from "@/components/icons";

const MAX_QTY = 10;

export function PurchasePanel({ name, label, stockNote }: { name: string; label: string; stockNote: string }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);

  const stepper =
    "flex h-full w-11 items-center justify-center text-ink transition-colors duration-150 hover:bg-surface disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent lg:w-10";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
        <div className="inline-flex h-11 items-center self-start rounded-md border border-line bg-canvas">
          <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className={stepper}>
            <MinusIcon size={16} />
          </button>
          <span aria-live="polite" aria-label={`Quantity ${qty}`} className="w-9 text-center text-body font-medium text-ink tabular-nums">
            {qty}
          </span>
          <button type="button" aria-label="Increase quantity" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} className={stepper}>
            <PlusIcon size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => add(name, qty)}
          className="h-[52px] w-full rounded-md bg-ink px-5 text-body font-medium text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 lg:h-11 lg:flex-1"
        >
          {label}
        </button>
      </div>
      {stockNote && (
        <p className="flex items-center gap-1 text-small-mobile text-secondary lg:text-small">
          <CheckIcon size={16} />
          {stockNote}
        </p>
      )}
    </div>
  );
}
