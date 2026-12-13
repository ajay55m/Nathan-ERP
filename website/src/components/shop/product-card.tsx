import Link from "next/link";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { CompareToggle } from "@/components/shop/compare-toggle";
import { EmiNote } from "@/components/shop/emi-note";
import { PriceBlock } from "@/components/shop/price-block";
import { ProductImage } from "@/components/shop/product-image";
import { RatingSummary } from "@/components/shop/rating";
import { SpecChips } from "@/components/shop/spec-chips";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

/** Deal-style tags get the amber offer highlight; everything else stays neutral. */
const DEAL_TAGS = new Set(["Top Deal", "Deal of the Day"]);

interface ProductCardProps {
  product: Product;
  className?: string;
  /** Preload the image (first visible row only). */
  preload?: boolean;
  sizes?: string;
}

export function ProductCard({ product, className, preload, sizes }: ProductCardProps) {
  const href = `/product/${product.slug}`;
  const tag = product.tags[0];

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card border bg-surface transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card-hover focus-within:border-border-strong",
        className,
      )}
    >
      <div className="relative">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          preload={preload}
          sizes={sizes}
          imageClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1 sm:left-3 sm:top-3">
          {tag && (
            <Badge variant={DEAL_TAGS.has(tag) ? "offer" : "neutral"} className="shadow-sm">
              {tag}
            </Badge>
          )}
          {!product.inStock && (
            <Badge variant="secondary" className="shadow-sm">
              Out of stock
            </Badge>
          )}
        </div>
        <WishlistButton
          productId={product.id}
          productName={product.name}
          className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
        <p className="text-caption font-semibold uppercase tracking-wider text-ink-muted">
          {product.brand}
          <span className="font-normal normal-case tracking-normal text-ink-subtle"> · {product.modelYear} model</span>
        </p>
        <h3 className="font-sans text-small font-medium text-ink sm:text-body">
          {/* Stretched link: the whole card opens the product. */}
          <Link
            href={href}
            className="line-clamp-2 min-h-10 outline-none after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring sm:min-h-12"
          >
            {product.name}
          </Link>
        </h3>
        <SpecChips product={product} className="hidden min-[400px]:flex" />
        <RatingSummary rating={product.rating} count={product.reviewCount} />

        <div className="mt-auto space-y-1 pt-1">
          <PriceBlock price={product.price} mrp={product.mrp} size="sm" />
          <EmiNote price={product.price} />
        </div>

        <div className="relative z-10 flex gap-2 pt-1">
          <AddToCartButton product={product} compact className="flex-1 px-3" />
          <CompareToggle productId={product.id} category={product.category} />
        </div>
      </div>
    </article>
  );
}
