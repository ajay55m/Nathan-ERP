"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { EmiNote } from "@/components/shop/emi-note";
import { PriceBlock } from "@/components/shop/price-block";
import { ProductImage } from "@/components/shop/product-image";
import { RatingSummary } from "@/components/shop/rating";
import { EnergyRating } from "@/components/shop/spec-chips";
import { EmptyState } from "@/components/shop/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { getCategory, getProductsByIds } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useCompareStore } from "@/store/list-stores";
import type { Product } from "@/types";

// Spec keys already covered by the fixed rows above them.
const FIXED_LABELS = new Set(["brand", "model", "model number", "model year", "capacity", "size", "energy rating", "star rating", "warranty"]);

type Row = { label: string; render: (p: Product) => React.ReactNode; raw?: (p: Product) => string };

export function CompareView() {
  const mounted = useMounted();
  const ids = useCompareStore((s) => s.ids);
  const category = useCompareStore((s) => s.category);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const [diffOnly, setDiffOnly] = useState(false);

  if (!mounted) return <Skeleton className="h-96 rounded-card" />;

  const products = getProductsByIds(ids);
  const cat = category ? getCategory(category) : undefined;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={GitCompareArrows}
        title="Nothing to compare yet"
        description="Tap “Compare” on two or more products from the same category to see them side by side."
      >
        <Button asChild size="lg">
          <Link href="/products">
            Browse products <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </EmptyState>
    );
  }

  const specKeys = Array.from(new Set(products.flatMap((p) => Object.keys(p.specs))));
  const rows: Row[] = [
    { label: "Brand", render: (p) => p.brand, raw: (p) => p.brand },
    { label: "Model number", render: (p) => <span className="price">{p.modelNumber}</span>, raw: (p) => p.modelNumber },
    { label: "Model year", render: (p) => p.modelYear, raw: (p) => String(p.modelYear) },
    { label: cat?.sizeLabel ?? "Capacity", render: (p) => p.capacity, raw: (p) => p.capacity },
    {
      label: "Energy rating",
      render: (p) => (p.energyRating ? <EnergyRating stars={p.energyRating} /> : <span className="text-ink-subtle">Not rated</span>),
      raw: (p) => String(p.energyRating ?? "-"),
    },
    {
      label: "Customer rating",
      render: (p) => <RatingSummary rating={p.rating} count={p.reviewCount} />,
      raw: (p) => p.rating.toFixed(1),
    },
    { label: "Warranty", render: (p) => p.warranty, raw: (p) => p.warranty },
    ...specKeys
      .filter((k) => !FIXED_LABELS.has(k.toLowerCase()) && k.toLowerCase() !== cat?.sizeLabel.toLowerCase())
      .map<Row>((k) => ({
      label: k,
      render: (p) => p.specs[k] ?? <span className="text-ink-subtle">–</span>,
      raw: (p) => p.specs[k] ?? "-",
    })),
  ];
  const visibleRows =
    diffOnly && products.length > 1 ? rows.filter((r) => new Set(products.map((p) => r.raw?.(p))).size > 1) : rows;

  const lowest = Math.min(...products.map((p) => p.price));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-small text-ink-muted" role="status">
          {products.length} {cat?.shortName.toLowerCase() ?? "models"} selected
          {products.length < 2 && " – add one more to compare"}
        </p>
        <div className="flex items-center gap-2">
          <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full border bg-surface px-4 text-small font-medium text-ink">
            <input
              type="checkbox"
              checked={diffOnly}
              onChange={(e) => setDiffOnly(e.target.checked)}
              className="size-4 accent-[var(--color-primary)]"
            />
            Only differences
          </label>
          <Button variant="ghost" size="sm" onClick={clear} className="h-11 text-ink-muted">
            Clear all
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-card border bg-surface">
        <table className="w-full min-w-[640px] table-fixed border-collapse text-small">
          <caption className="sr-only">Comparison of {products.map((p) => p.name).join(", ")}</caption>
          <colgroup>
            <col className="w-36 sm:w-44" />
            {products.map((p) => (
              <col key={p.id} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b align-top">
              <th scope="col" className="sticky left-0 z-10 bg-surface p-4 text-left text-caption font-semibold uppercase tracking-wider text-ink-muted">
                Model
              </th>
              {products.map((p) => (
                <th key={p.id} scope="col" className="p-4 text-left font-normal">
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => remove(p.id)}
                      className="absolute -right-2 -top-2 z-10 size-11 text-ink-muted"
                      aria-label={`Remove ${p.name} from comparison`}
                    >
                      <X aria-hidden="true" />
                    </Button>
                    <Link href={`/product/${p.slug}`} className="block">
                      <span className="relative mx-auto block size-28 overflow-hidden rounded-control sm:size-32">
                        <ProductImage src={p.images[0]} alt="" sizes="128px" />
                      </span>
                      <span className="mt-3 line-clamp-2 font-semibold text-ink hover:underline">{p.name}</span>
                    </Link>
                    <PriceBlock price={p.price} mrp={p.mrp} size="sm" className="mt-2" />
                    {p.price === lowest && products.length > 1 && (
                      <span className="mt-1 inline-block rounded-full bg-success-soft px-2 py-0.5 text-caption font-semibold text-success">
                        Lowest price
                      </span>
                    )}
                    <EmiNote price={p.price} className="mt-1" />
                    <AddToCartButton product={p} compact className="mt-3" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r, i) => (
              <tr key={r.label} className={cn("border-b last:border-0", i % 2 === 1 && "bg-surface-subtle/60")}>
                <th
                  scope="row"
                  className={cn(
                    "sticky left-0 z-10 p-4 text-left align-top font-normal text-ink-muted",
                    i % 2 === 1 ? "bg-surface-subtle" : "bg-surface",
                  )}
                >
                  {r.label}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="p-4 align-top font-medium text-ink">
                    {r.render(p)}
                  </td>
                ))}
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={products.length + 1} className="p-6 text-center text-ink-muted">
                  These models have identical listed specifications.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {cat && products.length < 4 && (
        <Button asChild variant="outline" className="mt-4">
          <Link href={`/category/${cat.slug}`}>Add more {cat.shortName.toLowerCase()}</Link>
        </Button>
      )}
    </div>
  );
}
