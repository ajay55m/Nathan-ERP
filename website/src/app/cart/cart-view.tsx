"use client";

import Link from "next/link";
import { useEffect } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Heart, ShoppingBag, Trash2, Truck } from "lucide-react";
import { OrderSummary } from "@/components/shop/order-summary";
import { PincodeCheck } from "@/components/shop/pincode-check";
import { ProductImage } from "@/components/shop/product-image";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { EmptyState } from "@/components/shop/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { useStickyBarOffset } from "@/hooks/use-sticky-bar";
import { discountPercent, formatINR } from "@/lib/format";
import { site } from "@/lib/site";
import { getCartTotals, getDeliveryFee, useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/list-stores";

export function CartView() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const hydrateFromErp = useCartStore((s) => s.hydrateFromErp);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  useEffect(() => {
    if (mounted) void hydrateFromErp();
  }, [mounted, hydrateFromErp]);
  useStickyBarOffset(mounted && items.length > 0);

  if (!mounted) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]" aria-busy="true" aria-label="Loading cart">
        <div className="space-y-4">
          <Skeleton className="h-14 rounded-card" />
          <Skeleton className="h-40 rounded-card" />
          <Skeleton className="h-40 rounded-card" />
        </div>
        <Skeleton className="h-80 rounded-card" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Browse this season's best prices on TVs, ACs, refrigerators and more – genuine products with brand warranty."
      >
        <Button asChild size="lg">
          <Link href="/products">
            Start shopping <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        {wishlistIds.length > 0 && (
          <Button asChild size="lg" variant="outline">
            <Link href="/wishlist">
              <Heart aria-hidden="true" /> View wishlist ({wishlistIds.length})
            </Link>
          </Button>
        )}
      </EmptyState>
    );
  }

  const { subtotal, count } = getCartTotals(items);
  const toFree = site.freeDeliveryMin - subtotal;
  const progress = Math.min(100, Math.round((subtotal / site.freeDeliveryMin) * 100));
  const total = subtotal + getDeliveryFee(subtotal);

  function moveToWishlist(id: string, name: string) {
    if (!wishlistIds.includes(id)) toggleWishlist(id);
    removeItem(id);
    toast.success("Moved to wishlist", { description: name });
  }

  return (
    <>
      <div className="grid gap-6 pb-24 lg:grid-cols-[1fr_380px] lg:items-start lg:pb-0">
        <div className="min-w-0 space-y-4">
          <div className="rounded-card border bg-surface p-4" role="status">
            <p className="flex items-center gap-2 text-small text-ink">
              <Truck className="size-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
              {toFree > 0 ? (
                <span>
                  Add <span className="price font-semibold">{formatINR(toFree)}</span> more for free delivery
                </span>
              ) : (
                <span className="font-semibold text-success">Your order gets free delivery</span>
              )}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-subtle" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${toFree > 0 ? "bg-ink" : "bg-success"}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <section className="overflow-hidden rounded-card border bg-surface" aria-labelledby="cart-items">
            <div className="flex items-center justify-between border-b px-4 py-2 sm:px-5">
              <h2 id="cart-items" className="text-h3 font-bold">
                {count} item{count === 1 ? "" : "s"}
              </h2>
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-ink-muted">
                Clear cart
              </Button>
            </div>
            <ul className="divide-y">
              {items.map((item) => {
                const off = discountPercent(item.price, item.mrp);
                return (
                  <li key={item.id} className="flex gap-4 p-4 sm:p-5">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative size-24 shrink-0 overflow-hidden rounded-control border bg-surface sm:size-28"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <ProductImage src={item.image} alt="" sizes="112px" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-caption font-semibold uppercase tracking-wider text-ink-muted">{item.brand}</p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-2 text-small font-medium text-ink hover:underline sm:text-body"
                      >
                        {item.name}
                      </Link>
                      <p className="price mt-1.5 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-body font-bold text-ink">{formatINR(item.price)}</span>
                        {off > 0 && (
                          <>
                            <s className="text-small text-ink-subtle">{formatINR(item.mrp)}</s>
                            <span className="text-small font-semibold text-primary">{off}% off</span>
                          </>
                        )}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                        <QuantityStepper
                          value={item.quantity}
                          max={item.maxQuantity}
                          onChange={(q) => updateQuantity(item.id, q)}
                          label={`Quantity of ${item.name}`}
                        />
                        <div className="flex items-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-11 text-ink-muted"
                            onClick={() => moveToWishlist(item.id, item.name)}
                            aria-label={`Move ${item.name} to wishlist`}
                          >
                            <Heart aria-hidden="true" />
                            <span className="hidden sm:inline">Save for later</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-11 text-ink-muted"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 aria-hidden="true" />
                            <span className="hidden sm:inline">Remove</span>
                          </Button>
                        </div>
                      </div>
                      {item.quantity > 1 && (
                        <p className="price mt-1 text-caption text-ink-muted">
                          Item total {formatINR(item.price * item.quantity)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="rounded-card border bg-surface p-4 sm:p-5">
            <PincodeCheck />
          </div>

          <Button asChild variant="ghost">
            <Link href="/products">
              <ArrowLeft aria-hidden="true" /> Continue shopping
            </Link>
          </Button>
        </div>

        <div className="lg:sticky lg:top-32">
          <OrderSummary items={items}>
            <Button asChild size="xl" className="hidden w-full lg:inline-flex">
              <Link href="/checkout">
                Proceed to checkout <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </OrderSummary>
        </div>
      </div>

      {/* Mobile sticky checkout bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-surface p-3 shadow-bar lg:hidden">
        <div className="container-page flex items-center gap-3 px-0">
          <div className="min-w-0 flex-1">
            <p className="text-caption text-ink-muted">Total ({count} item{count === 1 ? "" : "s"})</p>
            <p className="price text-h3 font-bold text-ink">{formatINR(total)}</p>
          </div>
          <Button asChild size="lg" className="flex-1">
            <Link href="/checkout">
              Checkout <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
}
