"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LayoutGrid, List, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { FilterPanel, type Filters } from "@/components/product/filter-panel";
import { ProductCard } from "@/components/product/product-card";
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
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
  { value: "discount", label: "Biggest Discount" },
] as const;

type SortKey = (typeof sortOptions)[number]["value"];

function sortProducts(list: Product[], sort: SortKey) {
  const out = [...list];
  switch (sort) {
    case "price-asc":
      return out.sort((a, b) => a.price - b.price);
    case "price-desc":
      return out.sort((a, b) => b.price - a.price);
    case "rating":
      return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "discount":
      return out.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp));
    default:
      return out.sort(
        (a, b) => Number(b.inStock) - Number(a.inStock) || b.reviewCount - a.reviewCount,
      );
  }
}

function countBy(list: Product[], key: (p: Product) => string) {
  const map = new Map<string, number>();
  list.forEach((p) => map.set(key(p), (map.get(key(p)) ?? 0) + 1));
  return map;
}

interface ProductListingProps {
  products: Product[];
  /** Show the category filter (used on the "all products" / search page). */
  showCategoryFilter?: boolean;
  initialCategories?: string[];
  emptyHint?: string;
}

export function ProductListing({
  products,
  showCategoryFilter = false,
  initialCategories = [],
  emptyHint,
}: ProductListingProps) {
  const priceBounds = useMemo<[number, number]>(() => {
    if (!products.length) return [0, 1000];
    const prices = products.map((p) => p.price);
    const lo = Math.floor(Math.min(...prices) / 100) * 100;
    const hi = Math.ceil(Math.max(...prices) / 100) * 100;
    return [lo, hi === lo ? lo + 100 : hi];
  }, [products]);

  const initialFilters: Filters = useMemo(
    () => ({
      categories: initialCategories,
      brands: [],
      price: priceBounds,
      minRating: 0,
      inStockOnly: false,
    }),
    [initialCategories, priceBounds],
  );

  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [sort, setSort] = useState<SortKey>("popular");
  const [view, setView] = useState<"grid" | "list">("grid");

  const brandOptions = useMemo(() => {
    const counts = countBy(products, (p) => p.brand);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
  }, [products]);

  const categoryOptions = useMemo(() => {
    if (!showCategoryFilter) return undefined;
    const counts = countBy(products, (p) => p.category);
    return categories
      .filter((c) => counts.has(c.slug))
      .map((c) => ({ value: c.slug, label: c.name, count: counts.get(c.slug)! }));
  }, [products, showCategoryFilter]);

  const results = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        (!filters.categories.length || filters.categories.includes(p.category)) &&
        (!filters.brands.length || filters.brands.includes(p.brand)) &&
        p.price >= filters.price[0] &&
        p.price <= filters.price[1] &&
        p.rating >= filters.minRating &&
        (!filters.inStockOnly || p.inStock),
    );
    return sortProducts(filtered, sort);
  }, [products, filters, sort]);

  /* Active filter chips */
  const chips: { label: string; clear: () => void }[] = [];
  filters.categories.forEach((c) =>
    chips.push({
      label: categories.find((x) => x.slug === c)?.shortName ?? c,
      clear: () => setFilters((f) => ({ ...f, categories: f.categories.filter((v) => v !== c) })),
    }),
  );
  filters.brands.forEach((b) =>
    chips.push({
      label: b,
      clear: () => setFilters((f) => ({ ...f, brands: f.brands.filter((v) => v !== b) })),
    }),
  );
  if (filters.price[0] !== priceBounds[0] || filters.price[1] !== priceBounds[1]) {
    chips.push({
      label: `${formatINR(filters.price[0])} – ${formatINR(filters.price[1])}`,
      clear: () => setFilters((f) => ({ ...f, price: priceBounds })),
    });
  }
  if (filters.minRating) {
    chips.push({
      label: `${filters.minRating}★ & up`,
      clear: () => setFilters((f) => ({ ...f, minRating: 0 })),
    });
  }
  if (filters.inStockOnly) {
    chips.push({
      label: "In stock",
      clear: () => setFilters((f) => ({ ...f, inStockOnly: false })),
    });
  }

  const resetAll = () => setFilters({ ...initialFilters, categories: [] });

  const panel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      brandOptions={brandOptions}
      categoryOptions={categoryOptions}
      priceBounds={priceBounds}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-40 rounded-2xl border bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading font-bold text-brand-navy">
              <SlidersHorizontal className="size-4" /> Filters
            </h2>
            {chips.length > 0 && (
              <button type="button" onClick={resetAll} className="text-xs font-semibold text-primary hover:underline">
                Clear all
              </button>
            )}
          </div>
          {panel}
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border bg-white p-2.5 sm:p-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="lg" className="lg:hidden">
                <SlidersHorizontal /> Filters
                {chips.length > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-white">
                    {chips.length}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[88%] max-w-sm gap-0 p-0">
              <SheetHeader className="border-b p-4">
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Narrow down {products.length} products</SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-4">{panel}</div>
              <SheetFooter className="grid grid-cols-2 gap-2 border-t p-4">
                <Button variant="outline" size="lg" onClick={resetAll}>
                  Clear all
                </Button>
                <SheetClose asChild>
                  <Button size="lg">Show {results.length} results</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <p className="hidden text-sm text-muted-foreground sm:block sm:pl-1">
            Showing <span className="font-semibold text-foreground">{results.length}</span> of {products.length} products
          </p>

          <div className="ml-auto flex items-center gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="h-10 w-[170px] sm:w-[200px]" aria-label="Sort products">
                <span className="hidden text-muted-foreground sm:inline">Sort:</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                {sortOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="hidden rounded-lg border p-0.5 sm:flex" role="group" aria-label="View">
              {(
                [
                  { key: "grid", icon: LayoutGrid, label: "Grid view" },
                  { key: "list", icon: List, label: "List view" },
                ] as const
              ).map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setView(key)}
                  aria-label={label}
                  aria-pressed={view === key}
                  className={cn(
                    "grid size-8.5 place-items-center rounded-md transition-colors",
                    view === key ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active chips */}
        {chips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.clear}
                className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-white"
              >
                {c.label}
                <X className="size-3" />
              </button>
            ))}
            <button type="button" onClick={resetAll} className="text-xs font-semibold text-muted-foreground hover:text-primary">
              Clear all
            </button>
          </div>
        )}

        {/* Results */}
        {results.length > 0 ? (
          <div
            className={cn(
              "grid gap-3 sm:gap-5",
              view === "grid" ? "grid-cols-2 md:grid-cols-3" : "grid-cols-1",
            )}
          >
            {results.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                layout={view}
                priority={i < 2}
                className="animate-in fade-in-0 duration-500"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-secondary text-primary">
              <PackageSearch className="size-8" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-bold text-brand-navy">No products found</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {emptyHint ?? "Try removing a filter or widening the price range."}
            </p>
            <div className="mt-5 flex gap-2">
              {chips.length > 0 && (
                <Button variant="outline" onClick={resetAll}>
                  Clear filters
                </Button>
              )}
              <Button asChild>
                <Link href="/products">Browse all products</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
