"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { LayoutGrid, Search, TrendingUp, X } from "lucide-react";
import { categories, searchProducts } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

const popular = ["BLDC fan", "Inverter AC", "Smart TV", "Havells wire", "Mixer grinder"];

type Suggestion =
  | { type: "category"; label: string; href: string }
  | { type: "product"; label: string; href: string; image: string; price: number; brand: string }
  | { type: "query"; label: string; href: string };

export function SearchBar({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return popular.map((p) => ({
        type: "query" as const,
        label: p,
        href: `/products?q=${encodeURIComponent(p)}`,
      }));
    }
    const cats = categories
      .filter((c) => c.name.toLowerCase().includes(q) || c.shortName.toLowerCase().includes(q))
      .slice(0, 2)
      .map((c) => ({ type: "category" as const, label: c.name, href: `/category/${c.slug}` }));
    const prods = searchProducts(q)
      .slice(0, 5)
      .map((p) => ({
        type: "product" as const,
        label: p.name,
        href: `/product/${p.slug}`,
        image: p.images[0],
        price: p.price,
        brand: p.brand,
      }));
    return [...cats, ...prods];
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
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
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showEmpty = open && query.trim() && suggestions.length === 0;

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <form onSubmit={onSubmit} role="search">
        <div className="group flex h-11 items-center rounded-xl border border-input bg-slate-50 pl-3.5 transition-all focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
          <Search className="size-4.5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            autoFocus={autoFocus}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search TVs, ACs, fans, wires…"
            className="h-full w-full min-w-0 bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mr-1 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
          <button
            type="submit"
            className="mr-1 hidden h-9 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90 sm:flex"
          >
            Search
          </button>
        </div>
      </form>

      {open && (suggestions.length > 0 || showEmpty) && (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border bg-popover shadow-2xl shadow-slate-900/10 animate-in fade-in-0 slide-in-from-top-1"
        >
          {!query.trim() && (
            <p className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Popular searches
            </p>
          )}
          {showEmpty && (
            <p className="px-4 py-4 text-sm text-muted-foreground">
              No matches for “{query}”. Press Enter to search all products.
            </p>
          )}
          <ul className="py-1.5">
            {suggestions.map((s, i) => (
              <li key={`${s.type}-${s.href}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(s.href)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors",
                    i === active ? "bg-accent" : "hover:bg-accent",
                  )}
                >
                  {s.type === "product" ? (
                    <Image
                      src={s.image}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 shrink-0 rounded-md border bg-slate-50 object-cover"
                    />
                  ) : (
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-primary">
                      {s.type === "category" ? (
                        <LayoutGrid className="size-4" />
                      ) : (
                        <TrendingUp className="size-4" />
                      )}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-foreground">{s.label}</span>
                    {s.type === "category" && (
                      <span className="text-xs text-muted-foreground">Category</span>
                    )}
                    {s.type === "product" && (
                      <span className="text-xs text-muted-foreground">
                        {s.brand} · <span className="font-semibold text-foreground">{formatINR(s.price)}</span>
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
