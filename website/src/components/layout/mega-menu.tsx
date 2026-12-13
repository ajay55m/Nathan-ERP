"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { NavigationMenu } from "radix-ui";
import { CategoryIcon } from "@/components/shop/category-icon";
import { formatINR } from "@/lib/format";

export interface MegaMenuCategory {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  count: number;
  brands: string[];
  sizes: string[];
  sizeLabel: string;
  picks: { slug: string; name: string; brand: string; price: number; image: string }[];
}

/**
 * Desktop category mega-menu. Radix handles hover intent, keyboard
 * navigation (arrows, Esc) and ARIA. One panel per category:
 * brands → sizes → two popular models.
 */
export function MegaMenu({ items }: { items: MegaMenuCategory[] }) {
  return (
    // Not `relative`: the viewport positions against the header container so
    // the panel spans the full content width.
    <NavigationMenu.Root className="flex-1" delayDuration={120}>
      <NavigationMenu.List className="flex items-center gap-0.5">
        {items.map((c) => (
          <NavigationMenu.Item key={c.slug} value={c.slug}>
            <NavigationMenu.Trigger className="group inline-flex h-12 items-center gap-1 rounded-lg px-3 text-small font-medium text-ink transition-colors hover:text-primary data-[state=open]:text-primary">
              {c.shortName}
              <ChevronDown
                className="size-3.5 text-ink-subtle transition-transform duration-200 group-data-[state=open]:rotate-180"
                aria-hidden="true"
              />
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className="data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in-0 data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out-0">
              <div className="grid grid-cols-[1.1fr_1fr_1fr_1.6fr] gap-8 p-8">
                <div>
                  <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
                    <CategoryIcon slug={c.slug} className="size-6" />
                  </span>
                  <p className="mt-4 font-heading text-h3 font-bold text-ink">{c.name}</p>
                  <p className="mt-1 text-small text-ink-muted">{c.description}</p>
                  <NavigationMenu.Link asChild>
                    <Link
                      href={`/category/${c.slug}`}
                      className="mt-4 inline-flex h-11 items-center gap-1.5 text-small font-semibold text-primary hover:underline"
                    >
                      View all {c.count} models <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </NavigationMenu.Link>
                </div>

                <div>
                  <p className="mb-3 text-caption font-semibold uppercase tracking-[0.14em] text-ink-subtle">Brands</p>
                  <ul className="space-y-0.5">
                    {c.brands.map((b) => (
                      <li key={b}>
                        <NavigationMenu.Link asChild>
                          <Link
                            href={`/products?category=${c.slug}&brand=${encodeURIComponent(b)}`}
                            className="flex min-h-9 items-center text-small text-ink-muted transition-colors hover:text-ink"
                          >
                            {b} {c.shortName}
                          </Link>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-3 text-caption font-semibold uppercase tracking-[0.14em] text-ink-subtle">{c.sizeLabel}</p>
                  <ul className="flex flex-wrap gap-2">
                    {c.sizes.map((s) => (
                      <li key={s}>
                        <NavigationMenu.Link asChild>
                          <Link
                            href={`/products?category=${c.slug}&q=${encodeURIComponent(s)}`}
                            className="inline-flex h-9 items-center rounded-full border px-3 text-small text-ink transition-colors hover:border-ink-subtle"
                          >
                            {s}
                          </Link>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-3 text-caption font-semibold uppercase tracking-[0.14em] text-ink-subtle">Popular models</p>
                  <ul className="grid grid-cols-2 gap-4">
                    {c.picks.map((p) => (
                      <li key={p.slug}>
                        <NavigationMenu.Link asChild>
                          <Link href={`/product/${p.slug}`} className="group block">
                            <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-surface-subtle">
                              <Image
                                src={p.image}
                                alt=""
                                fill
                                sizes="200px"
                                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </span>
                            <span className="mt-2 line-clamp-2 text-small text-ink group-hover:text-primary">{p.name}</span>
                            <span className="price mt-0.5 block text-small font-semibold text-ink">{formatINR(p.price)}</span>
                          </Link>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>

      <div className="absolute inset-x-0 top-full z-50 flex justify-center">
        <NavigationMenu.Viewport className="relative mt-px h-(--radix-navigation-menu-viewport-height) w-full origin-top overflow-hidden rounded-b-card border border-t-0 bg-surface shadow-popover transition-[height] duration-200 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      </div>
    </NavigationMenu.Root>
  );
}
