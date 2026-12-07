import Link from "next/link";
import { BadgePercent, Check, CreditCard } from "lucide-react";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { PriceTag } from "@/components/product/price-tag";
import { ProductImage } from "@/components/product/product-image";
import { RatingBadge } from "@/components/product/rating-stars";
import { discountPercent, emiPerMonth, formatINR, isEmiEligible } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list";
  className?: string;
  priority?: boolean;
}

export function ProductCard({
  product,
  layout = "grid",
  className,
  priority,
}: ProductCardProps) {
  const off = discountPercent(product.price, product.mrp);
  const href = `/product/${product.slug}`;
  const isList = layout === "list";

  return (
    <article
      className={cn(
        "group relative flex overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5",
        isList ? "flex-row" : "flex-col",
        className,
      )}
    >
      {/* Image */}
      <Link
        href={href}
        className={cn(
          "relative block shrink-0 overflow-hidden",
          isList ? "w-32 sm:w-56" : "w-full",
        )}
        aria-label={product.name}
      >
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {off > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-brand-orange px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <BadgePercent className="size-3" />
              {off}% OFF
            </span>
          )}
          {product.tags[0] && (
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-primary shadow-sm ring-1 ring-primary/10">
              {product.tags[0]}
            </span>
          )}
        </div>
        {!product.inStock && (
          <div className="absolute inset-0 grid place-items-center bg-white/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className={cn("flex flex-1 flex-col gap-2 p-3.5 sm:p-4", isList && "sm:p-5")}>
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
          {product.brand}
        </p>
        <Link href={href} className="focus-visible:outline-none">
          <h3
            className={cn(
              "text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary",
              isList ? "line-clamp-2 sm:text-base" : "line-clamp-2 min-h-[2.5rem]",
            )}
          >
            {product.name}
          </h3>
        </Link>
        <RatingBadge rating={product.rating} count={product.reviewCount} />

        {isList && (
          <ul className="hidden space-y-1 text-sm text-muted-foreground sm:block">
            {product.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex items-start gap-1.5">
                <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                {h}
              </li>
            ))}
          </ul>
        )}

        <PriceTag price={product.price} mrp={product.mrp} size={isList ? "md" : "sm"} />

        {isEmiEligible(product.price) ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <CreditCard className="size-3.5 text-primary" />
            No Cost EMI from {formatINR(emiPerMonth(product.price))}/mo
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Free delivery in Thuckalay</p>
        )}

        <div className={cn("mt-auto pt-1", isList && "sm:max-w-56")}>
          <AddToCartButton product={product} size="default" className="h-9" />
        </div>
      </div>
    </article>
  );
}
