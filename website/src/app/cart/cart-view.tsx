"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { OrderSummary } from "@/components/cart/order-summary";
import { QuantitySelector } from "@/components/shared/quantity-selector";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { discountPercent, formatINR } from "@/lib/format";
import { site } from "@/lib/site";
import { getCartTotals, useCartStore } from "@/store/cart-store";

export function CartView() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const hydrateFromErp = useCartStore((s) => s.hydrateFromErp);

  useEffect(() => {
    if (mounted) {
      void hydrateFromErp();
    }
  }, [mounted, hydrateFromErp]);

  if (!mounted) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed bg-white px-6 py-20 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-secondary text-primary">
          <ShoppingBag className="size-10" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-brand-navy">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Looks like you haven&apos;t added anything yet. Explore our best deals on appliances and electricals.
        </p>
        <Button asChild size="xl" className="mt-6">
          <Link href="/products">
            Start shopping <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const { subtotal } = getCartTotals(items);
  const toFree = site.freeDeliveryMin - subtotal;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-4">
        {toFree > 0 && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
            Add <span className="font-bold">{formatINR(toFree)}</span> more to get{" "}
            <span className="font-bold">FREE delivery</span>.
          </div>
        )}
        <div className="overflow-hidden rounded-2xl border bg-white">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-heading font-bold text-brand-navy">
              Cart ({items.length} product{items.length === 1 ? "" : "s"})
            </h2>
            <button
              type="button"
              onClick={clearCart}
              className="text-sm font-medium text-muted-foreground hover:text-destructive"
            >
              Clear cart
            </button>
          </div>
          <ul className="divide-y">
            {items.map((item) => {
              const off = discountPercent(item.price, item.mrp);
              return (
                <li key={item.id} className="flex gap-4 p-4 sm:p-5 animate-in fade-in-0">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative size-24 shrink-0 overflow-hidden rounded-xl border bg-slate-50 sm:size-28"
                  >
                    <Image src={item.image} alt={item.name} fill sizes="112px" unoptimized={item.image.endsWith(".svg")} className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary">{item.brand}</p>
                    <Link
                      href={`/product/${item.slug}`}
                      className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary sm:text-base"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                      <span className="font-heading text-lg font-bold">{formatINR(item.price)}</span>
                      {off > 0 && (
                        <>
                          <span className="text-sm text-muted-foreground line-through">{formatINR(item.mrp)}</span>
                          <span className="text-sm font-semibold text-emerald-600">{off}% off</span>
                        </>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <QuantitySelector
                        size="sm"
                        value={item.quantity}
                        max={item.maxQuantity}
                        onChange={(q) => updateQuantity(item.id, q)}
                      />
                      <div className="flex items-center gap-4">
                        {item.quantity > 1 && (
                          <span className="text-sm text-muted-foreground">
                            Total: <span className="font-semibold text-foreground">{formatINR(item.price * item.quantity)}</span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-destructive"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="size-4" />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <Button asChild variant="ghost">
          <Link href="/products">
            <ArrowLeft /> Continue shopping
          </Link>
        </Button>
      </div>

      <div className="lg:sticky lg:top-40">
        <OrderSummary items={items}>
          <Button asChild size="xl" variant="accent" className="w-full">
            <Link href="/checkout">
              Proceed to checkout <ArrowRight />
            </Link>
          </Button>
        </OrderSummary>
      </div>
    </div>
  );
}
