"use client";

import Link from "next/link";
import { ArrowRight, Heart, Trash2 } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { EmiNote } from "@/components/shop/emi-note";
import { PriceBlock } from "@/components/shop/price-block";
import { ProductImage } from "@/components/shop/product-image";
import { SpecChips } from "@/components/shop/spec-chips";
import { EmptyState, ProductGridSkeleton } from "@/components/shop/states";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { getProductsByIds, getSuccessor } from "@/lib/data";
import { useWishlistStore } from "@/store/list-stores";

export function WishlistView() {
  const mounted = useMounted();
  const ids = useWishlistStore((s) => s.ids);
  const remove = useWishlistStore((s) => s.remove);
  const clear = useWishlistStore((s) => s.clear);

  if (!mounted) return <ProductGridSkeleton count={4} />;

  const products = getProductsByIds(ids);

  if (!products.length) {
    return (
      <EmptyState
        icon={Heart}
        title="No saved products yet"
        description="Tap the heart on any product to save it here and compare prices later."
      >
        <Button asChild size="lg">
          <Link href="/products">
            Browse products <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-small text-ink-muted" role="status">
          {products.length} saved product{products.length === 1 ? "" : "s"}
        </p>
        <Button variant="ghost" size="sm" onClick={clear} className="text-ink-muted">
          Clear all
        </Button>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const successor = getSuccessor(p);
          return (
            <li key={p.id} className="flex gap-4 rounded-card border bg-surface p-4">
              <Link href={`/product/${p.slug}`} className="relative size-28 shrink-0 overflow-hidden rounded-control" tabIndex={-1} aria-hidden="true">
                <ProductImage src={p.images[0]} alt="" sizes="112px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-caption font-semibold uppercase tracking-wider text-ink-muted">
                  {p.brand} · {p.modelYear}
                </p>
                <Link href={`/product/${p.slug}`} className="line-clamp-2 text-small font-medium text-ink hover:underline">
                  {p.name}
                </Link>
                <SpecChips product={p} max={2} className="mt-2" />
                <PriceBlock price={p.price} mrp={p.mrp} size="sm" className="mt-2" />
                <EmiNote price={p.price} className="mt-1" />
                {successor && (
                  <Link href={`/product/${successor.slug}`} className="mt-1 text-caption font-semibold text-primary hover:underline">
                    Newer model: {successor.modelNumber}
                  </Link>
                )}
                <div className="mt-auto flex items-center gap-2 pt-3">
                  <AddToCartButton product={p} compact className="flex-1" />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => remove(p.id)}
                    aria-label={`Remove ${p.name} from wishlist`}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
