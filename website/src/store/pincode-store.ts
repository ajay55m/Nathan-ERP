"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Delivery pincode, remembered across product, cart and checkout pages. */
interface PincodeState {
  pincode: string;
  setPincode: (pin: string) => void;
}

export const usePincodeStore = create<PincodeState>()(
  persist(
    (set) => ({
      pincode: "",
      setPincode: (pincode) => set({ pincode }),
    }),
    { name: "nathan-agencies-pincode", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);
