"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { getCartTotals, useCartStore } from "@/store/cart-store";

export function CartLink() {
  const items = useCartStore((s) => s.items);
  const mounted = useMounted();
  const count = mounted ? getCartTotals(items).count : 0;

  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      <span className="relative">
        <ShoppingCart className="size-5.5" />
        {count > 0 && (
          <span
            key={count}
            className="absolute -right-2 -top-2 grid min-w-5 place-items-center rounded-full bg-brand-orange px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-white animate-in zoom-in-50"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="hidden lg:inline">Cart</span>
    </Link>
  );
}
