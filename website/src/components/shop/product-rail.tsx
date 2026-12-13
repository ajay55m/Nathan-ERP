import { ProductCard } from "@/components/shop/product-card";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

/**
 * Home-page product row: swipeable on mobile (cards peek to hint scrolling),
 * a 4-column grid from the large breakpoint.
 */
export function ProductRail({ products, className }: { products: Product[]; className?: string }) {
  return (
    <ul
      className={cn(
        "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0",
        className,
      )}
    >
      {products.map((p) => (
        <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-auto">
          <ProductCard product={p} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 31vw, 46vw" />
        </li>
      ))}
    </ul>
  );
}

/** Responsive grid used by listings, wishlist and related models. */
export function ProductGrid({
  products,
  className,
  columns = 3,
  preloadFirst = 0,
}: {
  products: Product[];
  className?: string;
  columns?: 3 | 4;
  preloadFirst?: number;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-4",
        columns === 4 ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-3",
        className,
      )}
    >
      {products.map((p, i) => (
        <li key={p.id} className="animate-in fade-in-0 duration-200">
          <ProductCard
            product={p}
            preload={i < preloadFirst}
            sizes={
              columns === 4
                ? "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                : "(min-width: 1024px) 28vw, (min-width: 768px) 33vw, 50vw"
            }
          />
        </li>
      ))}
    </ul>
  );
}
