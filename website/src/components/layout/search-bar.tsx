"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search, TrendingUp, X } from "lucide-react";
import { CategoryIcon } from "@/components/shop/category-icon";
import { categories, searchProducts } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

const popular = ["1.5 Ton inverter AC", "55 inch TV", "BLDC fan", "Front load", "Mixer grinder"];

type Suggestion =
  | { type: "category"; label: string; href: string; slug: string }
  | { type: "product"; label: string; href: string; image: string; price: number; brand: string; model: string }
  | { type: "query"; label: string; href: string };

/** Search with live suggestions: categories, matching models, popular searches. */
export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return popular.map((p) => ({ type: "query" as const, label: p, href: `/products?q=${encodeURIComponent(p)}` }));
    }
    const cats = categories
      .filter((c) => c.name.toLowerCase().includes(q) || c.shortName.toLowerCase().includes(q))
      .slice(0, 2)
      .map((c) => ({ type: "category" as const, label: c.name, href: `/category/${c.slug}`, slug: c.slug }));
    const prods = searchProducts(q)
      .slice(0, 5)
      .map((p) => ({
        type: "product" as const,
        label: p.name,
        href: `/product/${p.slug}`,
        image: p.images[0],
        price: p.price,
        brand: p.brand,
        model: p.modelNumber,
      }));
    return [...cats, ...prods];
  }, [query]);

  useEffect(() => {
    function onPointer(e: PointerEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    router.push(href);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (active >= 0 && suggestions[active]) return go(suggestions[active].href);
    const q = query.trim();
    go(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return setOpen(false);
    if (!open || !suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
    }
  }

  const showEmpty = open && query.trim() && suggestions.length === 0;
  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <form onSubmit={onSubmit} role="search">
        <div className="flex h-11 items-center rounded-full border border-border-strong bg-surface-subtle pl-4 transition-[border-color,background-color,box-shadow] duration-150 focus-within:border-ink focus-within:bg-surface focus-within:ring-3 focus-within:ring-ring/15">
          <Search className="size-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search TVs, ACs, model numbers…"
            enterKeyHint="search"
            className="h-full w-full min-w-0 bg-transparent px-3 text-base outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? optionId(active) : undefined}
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </form>

      {open && (suggestions.length > 0 || showEmpty) && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-card border bg-popover shadow-popover animate-in fade-in-0 slide-in-from-top-1 duration-150">
          {!query.trim() && (
            <p className="px-4 pb-1 pt-3 text-caption font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Popular searches
            </p>
          )}
          {showEmpty && (
            <p className="px-4 py-4 text-small text-ink-muted">
              No matches for “{query}”. Press Enter to search all products, or ask us on WhatsApp.
            </p>
          )}
          <ul id={listId} role="listbox" aria-label="Search suggestions" className="py-1.5">
            {suggestions.map((s, i) => (
              <li
                key={`${s.type}-${s.href}`}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                onPointerEnter={() => setActive(i)}
                onClick={() => go(s.href)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 text-small transition-colors",
                  i === active ? "bg-surface-subtle" : "hover:bg-surface-subtle",
                )}
              >
                {s.type === "product" ? (
                  <Image
                    src={s.image}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 shrink-0 rounded-lg bg-surface-subtle object-cover"
                  />
                ) : (
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-subtle text-ink-muted">
                    {s.type === "category" ? (
                      <CategoryIcon slug={s.slug} className="size-5" />
                    ) : (
                      <TrendingUp className="size-4" aria-hidden="true" />
                    )}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-ink">{s.label}</span>
                  {s.type === "category" && <span className="text-caption text-ink-subtle">Category</span>}
                  {s.type === "product" && (
                    <span className="text-caption text-ink-muted">
                      {s.brand} · {s.model} ·{" "}
                      <span className="price font-semibold text-ink">{formatINR(s.price)}</span>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
