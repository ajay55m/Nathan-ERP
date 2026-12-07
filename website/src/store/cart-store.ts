"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types";
import { ERP_API_URL, getWebsiteSessionId, syncCartToErp } from "@/lib/erp";

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  hydrateFromErp: () => Promise<void>;
  syncCustomerToCart: () => void;
}

const MAX_PER_ITEM = 10;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        set((state) => {
          const maxQuantity = Math.min(MAX_PER_ITEM, Math.max(product.stock, 1));
          const existing = state.items.find((i) => i.id === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === product.id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, i.maxQuantity) }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand,
                price: product.price,
                mrp: product.mrp,
                image: product.images[0],
                quantity: Math.min(quantity, maxQuantity),
                maxQuantity,
              },
            ],
          };
        });
        void syncCartToErp(get().items);
      },
      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
        void syncCartToErp(get().items);
      },
      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id
              ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxQuantity)) }
              : i,
          ),
        }));
        void syncCartToErp(get().items);
      },
      clearCart: () => {
        set({ items: [] });
        void syncCartToErp([]);
      },
      hydrateFromErp: async () => {
        if (typeof window === "undefined") return;
        try {
          const res = await fetch(`${ERP_API_URL}/website/cart/${getWebsiteSessionId()}`, {
            cache: "no-store",
          });
          if (!res.ok) return;
          const cart = await res.json();
          if (
            cart &&
            cart.status === "ACTIVE" &&
            Array.isArray(cart.items) &&
            cart.items.length > 0 &&
            get().items.length === 0
          ) {
            set({ items: cart.items as CartItem[] });
          } else if (get().items.length > 0) {
            void syncCartToErp(get().items);
          }
        } catch {
          // Offline / ERP unavailable fallback keeps localStorage cart
        }
      },
      syncCustomerToCart: () => {
        void syncCartToErp(get().items);
      },
    }),
    {
      name: "nathan-agencies-cart",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

export function getCartTotals(items: CartItem[]) {
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
  const mrpTotal = items.reduce((n, i) => n + i.mrp * i.quantity, 0);
  return { count, subtotal, mrpTotal, savings: mrpTotal - subtotal };
}

/** Delivery is free above ₹999 within the local radius. */
export function getDeliveryFee(subtotal: number) {
  if (subtotal === 0) return 0;
  return subtotal >= 999 ? 0 : 49;
}
