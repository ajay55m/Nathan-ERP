"use client";

import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons";
import { formatINR } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types";

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  variant?: "default" | "outline-primary";
  /** Use "Add" on narrow cards; the icon carries the meaning. */
  compact?: boolean;
}

/**
 * Adds to cart with a toast confirmation. Out-of-stock products switch to a
 * WhatsApp "notify me" enquiry instead of a dead, disabled button.
 */
export function AddToCartButton({
  product,
  quantity = 1,
  className,
  size = "default",
  variant = "default",
  compact = false,
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  if (!product.inStock) {
    return (
      <Button asChild size={size} variant="outline" className={cn("w-full", className)}>
        <a
          href={whatsappLink(`Hi, please tell me when *${product.name}* is back in stock.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="size-4 text-whatsapp" />
          {compact ? (
            <>
              <span className="sm:hidden">Notify</span>
              <span className="hidden sm:inline">Notify me</span>
            </>
          ) : (
            "Notify me when available"
          )}
        </a>
      </Button>
    );
  }

  return (
    <Button
      size={size}
      variant={variant}
      className={cn("w-full", className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem(product, quantity);
        toast.success("Added to cart", {
          description: `${product.brand} ${product.modelNumber} · ${formatINR(product.price)}`,
          action: { label: "View cart", onClick: () => router.push("/cart") },
        });
      }}
    >
      <ShoppingBag />
      {compact ? (
        <>
          <span className="sm:hidden">Add</span>
          <span className="hidden sm:inline">Add to cart</span>
        </>
      ) : (
        "Add to cart"
      )}
    </Button>
  );
}
