"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FilterPanel, type FilterOption, type Filters } from "@/components/shop/filter-panel";
import { ProductGrid } from "@/components/shop/product-rail";
import { EmptyState } from "@/components/shop/states";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { categories } from "@/lib/data";
import { discountPercent, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

const sortOptions = [
  { value: "popular", label: "Popularity" },
  { value: "newest", label: "Newest models" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Customer rating" },
  { value: "discount", label: "Biggest discount" },
] as const;

type SortKey = (typeof sortOptions)[number]["value"];

function sortProducts(list: Product[], sort: SortKey) {
  const out = [...list];
  switch (sort) {
    case "newest":
      return out.sort((a, b) => b.modelYear - a.modelYear || b.reviewCount - a.reviewCount);
    case "price-asc":
      return out.sort((a, b) => a.price - b.price);
    case "price-desc":
      return out.sort((a, b) => b.price - a.price);
    case "rating":
      return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "discount":
      return out.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp));
    default:
      return out.sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.reviewCount - a.reviewCount);
  }
}

function countBy(list: Product[], key: (p: Product) => string) {
  const map = new Map<string, number>();
  list.forEach((p) => map.set(key(p), (map.get(key(p)) ?? 0) + 1));
  return map;
}

function bounds(list: Product[]): [number, number] {
  if (!list.length) return [0, 1000];
  const prices = list.map((p) => p.price);
  const lo = Math.floor(Math.min(...prices) / 100) * 100;
  const hi = Math.ceil(Math.max(...prices) / 100) * 100;
  return [lo, hi === lo ? lo + 100 : hi];
}

interface ProductListingProps {
  products: Product[];
  /** Show the category filter (all-products and search pages). */
  showCategoryFilter?: boolean;
  initialCategories?: string[];
  initialBrands?: string[];
  /** Label for the size filter, e.g. "Screen size". */
  sizeLabel?: string;
  emptyHint?: string;
}

export function ProductListing({
  products,
  showCategoryFilter = false,
  initialCategories = [],
  initialBrands = [],
  sizeLabel,
  emptyHint,
}: ProductListingProps) {
  const priceBounds = useMemo(() => bounds(products), [products]);
  const initialFilters = useMemo<Filters>(
    () => ({
      categories: initialCategories,
      brands: initialBrands,
      capacities: [],
      price: priceBounds,
      minRating: 0,
      minEnergy: 0,
      inStockOnly: false,
    }),
    [initialCategories, initialBrands, priceBounds],
  );

  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [sort, setSort] = useState<SortKey>("popular");
  // Keeps typing/sliding responsive on low-end phones; the grid catches up.
  const deferredFilters = useDeferredValue(filters);
  const stale = deferredFilters !== filters;

  /* Options are computed from the products in the selected categories. */
  const scoped = useMemo(
    () => (filters.categories.length ? products.filter((p) => filters.categories.includes(p.category)) : products),
    [products, filters.categories],
  );

  const brandOptions = useMemo<FilterOption[]>(() => {
    const counts = countBy(scoped, (p) => p.brand);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
  }, [scoped]);

  const categoryOptions = useMemo<FilterOption[] | undefined>(() => {
    if (!showCategoryFilter) return undefined;
    const counts = countBy(products, (p) => p.category);
    return categories
      .filter((c) => counts.has(c.slug))
      .map((c) => ({ value: c.slug, label: c.name, count: counts.get(c.slug)! }));
  }, [products, showCategoryFilter]);

  /* Size filter only makes sense within one category (inches vs tons). */
  const singleCategory = new Set(scoped.map((p) => p.category)).size === 1;
  const capacityOptions = useMemo<FilterOption[]>(() => {
    if (!singleCategory) return [];
    const byLabel = new Map<string, { value: number; count: number }>();
    scoped.forEach((p) => {
      const entry = byLabel.get(p.capacity) ?? { value: p.capacityValue, count: 0 };
      entry.count += 1;
      byLabel.set(p.capacity, entry);
    });
    return [...byLabel.entries()]
      .sort((a, b) => a[1].value - b[1].value)
      .map(([label, { count }]) => ({ value: label, label, count }));
  }, [scoped, singleCategory]);

  const capacityLabel =
    sizeLabel ?? (singleCategory ? categories.find((c) => c.slug === scoped[0]?.category)?.sizeLabel : undefined) ?? "Size";

  const energyOptions = useMemo(() => {
    const stars = new Set(scoped.map((p) => p.energyRating).filter((r): r is number => r !== null));
    return [5, 4, 3].filter((s) => [...stars].some((r) => r >= s));
  }, [scoped]);

  const results = useMemo(() => {
    const f = deferredFilters;
    const filtered = products.filter(
      (p) =>
        (!f.categories.length || f.categories.includes(p.category)) &&
        (!f.brands.length || f.brands.includes(p.brand)) &&
        (!f.capacities.length || f.capacities.includes(p.capacity)) &&
        p.price >= f.price[0] &&
        p.price <= f.price[1] &&
        p.rating >= f.minRating &&
        (!f.minEnergy || (p.energyRating ?? 0) >= f.minEnergy) &&
        (!f.inStockOnly || p.inStock),
    );
    return sortProducts(filtered, sort);
  }, [products, deferredFilters, sort]);

  /* Active filter chips */
  const chips: { key: string; label: string; clear: () => void }[] = [];
  filters.categories.forEach((c) =>
    chips.push({
      key: `c-${c}`,
      label: categories.find((x) => x.slug === c)?.shortName ?? c,
      clear: () => setFilters((f) => ({ ...f, categories: f.categories.filter((v) => v !== c), capacities: [] })),
    }),
  );
  filters.brands.forEach((b) =>
    chips.push({ key: `b-${b}`, label: b, clear: () => setFilters((f) => ({ ...f, brands: f.brands.filter((v) => v !== b) })) }),
  );
  filters.capacities.forEach((c) =>
    chips.push({ key: `s-${c}`, label: c, clear: () => setFilters((f) => ({ ...f, capacities: f.capacities.filter((v) => v !== c) })) }),
  );
  if (filters.price[0] !== priceBounds[0] || filters.price[1] !== priceBounds[1]) {
    chips.push({
      key: "price",
      label: `${formatINR(filters.price[0])} – ${formatINR(filters.price[1])}`,
      clear: () => setFilters((f) => ({ ...f, price: priceBounds })),
    });
  }
  if (filters.minEnergy) {
    chips.push({ key: "energy", label: `${filters.minEnergy}★ BEE & up`, clear: () => setFilters((f) => ({ ...f, minEnergy: 0 })) });
  }
  if (filters.minRating) {
    chips.push({ key: "rating", label: `${filters.minRating}★ & up`, clear: () => setFilters((f) => ({ ...f, minRating: 0 })) });
  }
  if (filters.inStockOnly) {
    chips.push({ key: "stock", label: "In stock", clear: () => setFilters((f) => ({ ...f, inStockOnly: false })) });
  }

  const resetAll = () =>
    setFilters({ ...initialFilters, categories: showCategoryFilter ? [] : initialFilters.categories, brands: [] });

  const panelProps = {
    filters,
    onChange: setFilters,
    brandOptions,
    categoryOptions,
    capacityOptions,
    capacityLabel,
    energyOptions,
    priceBounds,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[264px_1fr]">
      {/* Desktop: sticky sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="no-scrollbar sticky top-32 max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-card border bg-surface p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-body font-bold">
              <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
            </h2>
            {chips.length > 0 && (
              <button type="button" onClick={resetAll} className="text-small font-semibold text-primary hover:underline">
                Clear all
              </button>
            )}
          </div>
          <FilterPanel {...panelProps} idPrefix="side" />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="mb-4 flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal /> Filters
                {chips.length > 0 && (
                  <span className="price grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">
                    {chips.length}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-3xl p-0">
              <SheetHeader className="border-b px-5 py-4 text-left">
                <SheetTitle className="text-h3">Filters</SheetTitle>
                <SheetDescription>Narrow down {products.length} products</SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <FilterPanel {...panelProps} idPrefix="sheet" />
              </div>
              <SheetFooter className="grid grid-cols-2 gap-2 border-t px-5 py-4">
                <Button variant="outline" onClick={resetAll}>
                  Clear all
                </Button>
                <SheetClose asChild>
                  <Button>Show {results.length} results</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <p className="hidden text-small text-ink-muted sm:block" aria-live="polite">
            <span className="price font-semibold text-ink">{results.length}</span> of {products.length} models
          </p>

          <div className="ml-auto">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="w-[11.5rem] sm:w-[13.5rem]" aria-label="Sort products">
                <span className="text-ink-muted">Sort:</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                {sortOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value} className="min-h-11">
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active filters */}
        {chips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={c.clear}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-small font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                aria-label={`Remove filter ${c.label}`}
              >
                {c.label}
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={resetAll} className="h-9 px-2 text-small font-semibold text-ink-muted hover:text-ink">
              Clear all
            </button>
          </div>
        )}

        <p className="mb-3 text-small text-ink-muted sm:hidden" aria-live="polite">
          <span className="price font-semibold text-ink">{results.length}</span> of {products.length} models
        </p>

        {results.length > 0 ? (
          <div className={cn("transition-opacity duration-150", stale && "opacity-60")}>
            <ProductGrid products={results} preloadFirst={2} />
          </div>
        ) : (
          <EmptyState
            title="No models match these filters"
            description={emptyHint ?? "Try removing a filter or widening the price range."}
          >
            {chips.length > 0 && (
              <Button variant="outline" onClick={resetAll}>
                Clear filters
              </Button>
            )}
            <Button asChild>
              <Link href="/products">Browse all products</Link>
            </Button>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
