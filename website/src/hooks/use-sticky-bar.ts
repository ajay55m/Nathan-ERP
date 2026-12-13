"use client";

import { useEffect } from "react";

/**
 * Tells floating UI (WhatsApp/call buttons, compare tray) that a sticky bottom
 * bar is showing on mobile, so they lift above it via `.fab-offset`.
 */
export function useStickyBarOffset(active: boolean, height = "76px") {
  useEffect(() => {
    const root = document.documentElement;
    const mql = window.matchMedia("(max-width: 1023px)");
    const apply = () => root.style.setProperty("--sticky-bar-height", active && mql.matches ? height : "0px");
    apply();
    mql.addEventListener("change", apply);
    return () => {
      mql.removeEventListener("change", apply);
      root.style.removeProperty("--sticky-bar-height");
    };
  }, [active, height]);
}
