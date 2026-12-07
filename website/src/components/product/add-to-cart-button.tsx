"use client";

import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  variant?: "default" | "outline" | "accent";
  label?: string;
}

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  size = "lg",
  variant = "default",
  label = "Add to cart",
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  if (!product.inStock) {
    return (
      <Button size={size} variant="outline" disabled className={cn("w-full", className)}>
        Out of stock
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
          description: product.name,
          action: { label: "View cart", onClick: () => router.push("/cart") },
        });
      }}
    >
      <ShoppingCart />
      {label}
    </Button>
  );
}
