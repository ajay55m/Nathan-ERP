import { cn } from "@/lib/utils";
import { discountPercent, formatINR } from "@/lib/format";

interface PriceBlockProps {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Show "You save ₹X · Inclusive of all taxes" under the price. */
  showSavings?: boolean;
}

const sizes = {
  sm: { price: "text-[17px] leading-6", mrp: "text-caption", off: "text-caption" },
  md: { price: "text-h3", mrp: "text-small", off: "text-small" },
  lg: { price: "text-[28px] leading-9 sm:text-[32px] sm:leading-10", mrp: "text-body", off: "text-body" },
};

/**
 * Price with MRP strike-through and % off. A discounted price is shown in
 * brand red; full-price items stay neutral so red keeps meaning "on sale".
 */
export function PriceBlock({ price, mrp, size = "md", className, showSavings = false }: PriceBlockProps) {
  const off = discountPercent(price, mrp);
  const s = sizes[size];

  return (
    <div className={cn("price flex flex-col gap-1", className)}>
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="sr-only">Price</span>
        <span className={cn("font-heading font-bold tracking-tight", off > 0 ? "text-primary" : "text-ink", s.price)}>
          {formatINR(price)}
        </span>
        {off > 0 && (
          <>
            <span className="sr-only">, MRP</span>
            <s className={cn("text-ink-subtle", s.mrp)}>{formatINR(mrp)}</s>
            <span className={cn("font-semibold text-primary", s.off)}>{off}% off</span>
          </>
        )}
      </p>
      {showSavings && (
        <p className="text-small text-ink-muted">
          {off > 0 && (
            <>
              You save <span className="font-semibold text-ink">{formatINR(mrp - price)}</span> ·{" "}
            </>
          )}
          Inclusive of all taxes
        </p>
      )}
    </div>
  );
}
