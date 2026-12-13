"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Wishlist – product ids saved on this device. */
interface WishlistState {
  ids: string[];
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const has = get().ids.includes(id);
        set({ ids: has ? get().ids.filter((x) => x !== id) : [id, ...get().ids] });
        return !has;
      },
      remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
      clear: () => set({ ids: [] }),
    }),
    { name: "nathan-agencies-wishlist", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

/** Compare – up to COMPARE_MAX models from one category. */
export const COMPARE_MAX = 4;

export type CompareResult = "added" | "removed" | "full" | "other-category";

interface CompareState {
  ids: string[];
  category: string | null;
  toggle: (id: string, category: string) => CompareResult;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      category: null,
      toggle: (id, category) => {
        const { ids, category: current } = get();
        if (ids.includes(id)) {
          const next = ids.filter((x) => x !== id);
          set({ ids: next, category: next.length ? current : null });
          return "removed";
        }
        if (current && current !== category && ids.length) return "other-category";
        if (ids.length >= COMPARE_MAX) return "full";
        set({ ids: [...ids, id], category });
        return "added";
      },
      remove: (id) => {
        const next = get().ids.filter((x) => x !== id);
        set({ ids: next, category: next.length ? get().category : null });
      },
      clear: () => set({ ids: [], category: null }),
    }),
    { name: "nathan-agencies-compare", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);
