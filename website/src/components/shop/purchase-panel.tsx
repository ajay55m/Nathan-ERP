"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Zap } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { CompareToggle } from "@/components/shop/compare-toggle";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { Button } from "@/components/ui/button";
import { useStickyBarOffset } from "@/hooks/use-sticky-bar";
import { discountPercent, formatINR } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types";

/**
 * Quantity, Add to cart / Buy now, WhatsApp enquiry, wishlist and compare.
 * On phones a sticky bar with price + Add to cart appears once the main
 * buttons scroll out of view.
 */
export function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [showBar, setShowBar] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const max = Math.min(10, Math.max(product.stock, 1));
  const off = discountPercent(product.price, product.mrp);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Only after the buttons have scrolled *above* the viewport.
      setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useStickyBarOffset(showBar);

  const enquiry = `Hi Nathan Agencies, I'm interested in:\n*${product.name}* (${product.modelNumber})\nPrice: ${formatINR(
    product.price,
  )}\nPlease share availability and your best price.`;

  const buyNow = () => {
    addItem(product, qty);
    router.push("/checkout");
  };

  return (
    <>
      <div className="space-y-4">
        {product.inStock && (
          <div className="flex items-center gap-4">
            <span className="text-small font-medium text-ink">Quantity</span>
            <QuantityStepper value={qty} onChange={setQty} max={max} label="Quantity" />
            {product.stock <= 5 && (
              <span className="text-small font-medium text-primary">Only {product.stock} left</span>
            )}
          </div>
        )}

        <div ref={ctaRef} className="grid gap-3 sm:grid-cols-2">
          <AddToCartButton product={product} quantity={qty} size="lg" variant={product.inStock ? "outline-primary" : "default"} />
          {product.inStock && (
            <Button size="lg" onClick={buyNow}>
              <Zap /> Buy now
            </Button>
          )}
        </div>

        <Button asChild size="lg" variant="whatsapp" className="w-full">
          <a href={whatsappLink(enquiry)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" /> Ask for best price on WhatsApp
          </a>
        </Button>

        <div className="flex flex-wrap gap-2">
          <WishlistButton productId={product.id} productName={product.name} variant="inline" />
          <CompareToggle productId={product.id} category={product.category} variant="inline" />
        </div>
      </div>

      {/* Mobile sticky buy bar */}
      <div
        aria-hidden={!showBar}
        inert={!showBar}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t bg-surface px-4 py-3 shadow-bar transition-transform duration-200 ease-out lg:hidden",
          showBar ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="price min-w-0 flex-1">
            <p className={cn("font-heading text-h3 font-bold", off > 0 ? "text-primary" : "text-ink")}>
              {formatINR(product.price)}
            </p>
            {off > 0 && (
              <p className="text-caption text-ink-muted">
                <s>{formatINR(product.mrp)}</s> <span className="font-semibold text-primary">{off}% off</span>
              </p>
            )}
          </div>
          <AddToCartButton product={product} quantity={qty} className="w-auto flex-1" />
        </div>
      </div>
    </>
  );
}
