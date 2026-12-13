"use client";

import { GitCompareArrows } from "lucide-react";
import { toast } from "sonner";
import { useMounted } from "@/hooks/use-mounted";
import { getCategory } from "@/lib/data";
import { cn } from "@/lib/utils";
import { COMPARE_MAX, useCompareStore } from "@/store/list-stores";

/** Adds a model to the compare tray (same category only, max 4). */
export function CompareToggle({
  productId,
  category,
  className,
  variant = "icon",
}: {
  productId: string;
  category: string;
  className?: string;
  variant?: "icon" | "inline";
}) {
  const mounted = useMounted();
  const selected = useCompareStore((s) => s.ids.includes(productId));
  const toggle = useCompareStore((s) => s.toggle);
  const active = mounted && selected;

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const result = toggle(productId, category);
    if (result === "full") {
      toast.error(`You can compare up to ${COMPARE_MAX} models`, {
        description: "Remove one from the compare tray first.",
      });
    } else if (result === "other-category") {
      const current = getCategory(useCompareStore.getState().category ?? "");
      toast.error("Compare models from one category", {
        description: `Your tray has ${current?.name.toLowerCase() ?? "other products"}. Clear it to compare this one.`,
        action: {
          label: "Clear tray",
          onClick: () => {
            useCompareStore.getState().clear();
            useCompareStore.getState().toggle(productId, category);
          },
        },
      });
    }
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-control border px-4 text-sm font-semibold transition-colors",
          active
            ? "border-ink bg-ink text-surface"
            : "border-border-strong bg-surface text-ink hover:bg-surface-subtle",
          className,
        )}
      >
        <GitCompareArrows className="size-4.5" aria-hidden="true" />
        {active ? "Added to compare" : "Compare"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? "Remove from compare" : "Add to compare"}
      title={active ? "Remove from compare" : "Add to compare"}
      className={cn(
        "relative z-10 grid size-11 shrink-0 place-items-center rounded-control border transition-colors",
        active
          ? "border-ink bg-ink text-surface"
          : "border-border-strong bg-surface text-ink-muted hover:border-ink-subtle hover:text-ink",
        className,
      )}
    >
      <GitCompareArrows className="size-4.5" aria-hidden="true" />
    </button>
  );
}
