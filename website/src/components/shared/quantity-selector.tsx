"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  className,
  size = "md",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
  size?: "sm" | "md";
}) {
  const btn = size === "sm" ? "size-8" : "size-10";
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border bg-background",
        className,
      )}
    >
      <button
        type="button"
        className={cn(
          "grid place-items-center rounded-l-lg text-foreground transition-colors hover:bg-muted disabled:opacity-40",
          btn,
        )}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </button>
      <span
        className={cn("min-w-9 text-center text-sm font-semibold tabular-nums")}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={cn(
          "grid place-items-center rounded-r-lg text-foreground transition-colors hover:bg-muted disabled:opacity-40",
          btn,
        )}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
