import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";

/** Row of five stars with partial fill. Neutral ink so colour stays for CTAs. */
export function RatingStars({
  rating,
  className,
  size = "sm",
}: {
  rating: number;
  className?: string;
  size?: "sm" | "md";
}) {
  const icon = size === "sm" ? "size-3.5" : "size-4.5";
  return (
    <div className={cn("flex items-center gap-0.5", className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - (i - 1)));
        return (
          <span key={i} className={cn("relative inline-block", icon)}>
            <Star className={cn("absolute inset-0 text-border-strong", icon)} aria-hidden="true" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={cn("fill-ink text-ink", icon)} aria-hidden="true" />
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** Compact "★ 4.4 (1,284)". */
export function RatingSummary({
  rating,
  count,
  className,
}: {
  rating: number;
  count?: number;
  className?: string;
}) {
  return (
    <p className={cn("flex items-center gap-1 text-caption text-ink-muted", className)}>
      <Star className="size-3.5 fill-ink text-ink" aria-hidden="true" />
      <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span>
          ({formatNumber(count)}
          <span className="sr-only"> ratings</span>)
        </span>
      )}
    </p>
  );
}
