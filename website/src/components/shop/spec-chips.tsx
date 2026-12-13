import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

/** BEE energy label, e.g. "5★ BEE". */
export function EnergyRating({ stars, className }: { stars: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-0.5 rounded-full bg-success-soft px-2 text-caption font-semibold text-success",
        className,
      )}
      aria-label={`${stars} star BEE energy rating`}
    >
      {stars}
      <Star className="size-3 fill-current" aria-hidden="true" />
      <span aria-hidden="true">BEE</span>
    </span>
  );
}

/** Key specs at a glance: size/capacity, energy rating, product type. */
export function SpecChips({
  product,
  className,
  max = 3,
}: {
  product: Pick<Product, "capacity" | "energyRating" | "productType">;
  className?: string;
  max?: number;
}) {
  const chips = [product.capacity, product.productType].filter(Boolean);
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Key specifications">
      {chips.slice(0, product.energyRating ? max - 1 : max).map((c) => (
        <li
          key={c}
          className="inline-flex h-6 items-center rounded-full bg-surface-subtle px-2 text-caption font-medium text-ink-muted"
        >
          {c}
        </li>
      ))}
      {product.energyRating ? (
        <li>
          <EnergyRating stars={product.energyRating} />
        </li>
      ) : null}
    </ul>
  );
}
