import { cn } from "@/lib/utils";
import { discountPercent, formatINR } from "@/lib/format";

interface PriceTagProps {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showSavings?: boolean;
}

const sizes = {
  sm: { price: "text-base", mrp: "text-xs", off: "text-xs" },
  md: { price: "text-xl", mrp: "text-sm", off: "text-sm" },
  lg: { price: "text-3xl sm:text-4xl", mrp: "text-base", off: "text-base" },
};

export function PriceTag({
  price,
  mrp,
  size = "md",
  className,
  showSavings = false,
}: PriceTagProps) {
  const off = discountPercent(price, mrp);
  const s = sizes[size];
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className={cn("font-heading font-bold tracking-tight text-foreground", s.price)}>
          {formatINR(price)}
        </span>
        {off > 0 && (
          <>
            <span className={cn("text-muted-foreground line-through", s.mrp)}>
              {formatINR(mrp)}
            </span>
            <span className={cn("font-semibold text-emerald-600", s.off)}>{off}% off</span>
          </>
        )}
      </div>
      {showSavings && off > 0 && (
        <p className="text-sm font-medium text-emerald-700">
          You save {formatINR(mrp - price)} · Inclusive of all taxes
        </p>
      )}
    </div>
  );
}
