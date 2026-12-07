import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";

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
    <div
      className={cn("flex items-center gap-0.5", className)}
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - (i - 1)));
        return (
          <span key={i} className={cn("relative inline-block", icon)}>
            <Star className={cn("absolute inset-0 text-slate-300", icon)} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={cn("fill-amber-400 text-amber-400", icon)} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** Compact green badge: "4.4 ★ (1,284)" */
export function RatingBadge({
  rating,
  count,
  className,
}: {
  rating: number;
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5 text-xs", className)}>
      <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 font-semibold text-white">
        {rating.toFixed(1)}
        <Star className="size-3 fill-white" />
      </span>
      {count !== undefined && (
        <span className="text-muted-foreground">({formatNumber(count)})</span>
      )}
    </div>
  );
}
