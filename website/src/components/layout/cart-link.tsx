"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import { getCartTotals, useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/list-stores";

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      key={count}
      className="price absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-primary-foreground ring-2 ring-surface animate-in zoom-in-50 duration-200"
      aria-hidden="true"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

const linkClass =
  "relative flex size-11 items-center justify-center gap-2 rounded-control text-small font-medium text-ink transition-colors hover:bg-surface-subtle lg:w-auto lg:px-3";

export function CartLink() {
  const items = useCartStore((s) => s.items);
  const mounted = useMounted();
  const count = mounted ? getCartTotals(items).count : 0;

  return (
    <Link href="/cart" className={linkClass} aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
      <span className="relative">
        <ShoppingBag className="size-5.5" aria-hidden="true" />
        <CountBadge count={count} />
      </span>
      <span className="hidden lg:inline">Cart</span>
    </Link>
  );
}

export function WishlistLink({ className }: { className?: string }) {
  const ids = useWishlistStore((s) => s.ids);
  const mounted = useMounted();
  const count = mounted ? ids.length : 0;

  return (
    <Link
      href="/wishlist"
      className={cn(linkClass, "lg:w-11 lg:px-0", className)}
      aria-label={`Wishlist, ${count} saved`}
    >
      <span className="relative">
        <Heart className="size-5.5" aria-hidden="true" />
        <CountBadge count={count} />
      </span>
    </Link>
  );
}
