"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** − 1 + stepper with 44px buttons. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  className,
  label = "Quantity",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
  label?: string;
}) {
  const btn =
    "grid size-11 place-items-center text-ink transition-colors hover:bg-surface-subtle disabled:text-ink-subtle disabled:hover:bg-transparent";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center overflow-hidden rounded-control border border-border-strong bg-surface", className)}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </button>
      <output className="price min-w-10 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
