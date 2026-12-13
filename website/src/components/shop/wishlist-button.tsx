"use client";

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/store/list-stores";

/** Heart toggle. 44px hit area; filled red when saved. */
export function WishlistButton({
  productId,
  productName,
  className,
  variant = "floating",
}: {
  productId: string;
  productName: string;
  className?: string;
  /** floating: round button on an image · inline: outlined button with label */
  variant?: "floating" | "inline";
}) {
  const mounted = useMounted();
  const router = useRouter();
  const saved = useWishlistStore((s) => s.ids.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);
  const active = mounted && saved;

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(productId);
    if (added) {
      toast.success("Saved to wishlist", {
        description: productName,
        action: { label: "View", onClick: () => router.push("/wishlist") },
      });
    } else {
      toast("Removed from wishlist", { description: productName });
    }
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-control border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle",
          className,
        )}
      >
        <Heart className={cn("size-4.5 transition-transform duration-200", active && "scale-110 fill-primary text-primary")} aria-hidden="true" />
        {active ? "Saved" : "Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      className={cn(
        "grid size-11 place-items-center rounded-full bg-surface/95 text-ink shadow-sm ring-1 ring-border transition-[transform,color] duration-150 hover:scale-105 hover:text-primary",
        className,
      )}
    >
      <Heart className={cn("size-5 transition-transform duration-200", active && "scale-110 fill-primary text-primary")} aria-hidden="true" />
    </button>
  );
}
