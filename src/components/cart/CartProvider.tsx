"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

interface CartContextValue {
  count: number;
  add: (name: string, quantity: number) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/** Client-only bag state. There is no cart backend yet; the count resets on reload. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const add = useCallback((name: string, quantity: number) => {
    setCount((c) => c + quantity);
    setToast(quantity > 1 ? `${name} × ${quantity} added to bag` : `${name} added to bag`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ count, add }), [count, add]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        data-cart-toast=""
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center lg:inset-x-auto lg:top-[88px] lg:right-12 lg:bottom-auto"
      >
        {toast && (
          <p className="rounded-md bg-ink px-4 py-3 text-small text-white shadow-[0_8px_24px_rgb(28_26_23/0.10)]">
            {toast}
          </p>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
