"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { getProductsByIds } from "@/lib/data";
import { COMPARE_MAX, useCompareStore } from "@/store/list-stores";

/** Floating pill showing models queued for comparison. */
export function CompareTray() {
  const mounted = useMounted();
  const pathname = usePathname();
  const ids = useCompareStore((s) => s.ids);
  const clear = useCompareStore((s) => s.clear);

  if (!mounted || ids.length === 0 || pathname === "/compare" || pathname === "/checkout") return null;
  const items = getProductsByIds(ids);

  return (
    <div
      role="region"
      aria-label="Compare tray"
      className="fab-offset fixed left-4 z-40 flex items-center gap-2 rounded-full border bg-surface p-1.5 pr-2 shadow-fab animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
    >
      <div className="hidden -space-x-2 pl-1 sm:flex" aria-hidden="true">
        {items.map((p) => (
          <span key={p.id} className="relative size-8 overflow-hidden rounded-full border-2 border-surface bg-surface-subtle">
            <Image src={p.images[0]} alt="" fill sizes="32px" className="object-cover" />
          </span>
        ))}
      </div>
      <Link
        href="/compare"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-surface transition-colors hover:bg-ink/90"
      >
        <GitCompareArrows className="size-4" aria-hidden="true" />
        Compare {ids.length}/{COMPARE_MAX}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={clear}
        className="grid size-11 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
        aria-label="Clear compare tray"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
