import Link from "next/link";
import type { Brand } from "@/types";

/**
 * Brand logo grid. Wordmarks are set in ink so the row reads as one calm
 * band; swap each <span> for the brand's official SVG logo once dealer
 * artwork is available (keep them monochrome for the same effect).
 */
export function BrandStrip({ brands }: { brands: Brand[] }) {
  return (
    <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-card border bg-border sm:grid-cols-4 lg:grid-cols-6">
      {brands.map((b) => (
        <li key={b.slug} className="bg-surface">
          <Link
            href={`/products?brand=${encodeURIComponent(b.name)}`}
            className="group flex h-20 flex-col items-center justify-center px-2 text-center transition-colors duration-200 hover:bg-surface-subtle sm:h-24"
          >
            <span className="font-heading text-base font-extrabold uppercase tracking-[0.08em] text-ink-muted transition-colors duration-200 group-hover:text-ink sm:text-xl">
              {b.name}
            </span>
            <span className="mt-1 hidden text-caption text-ink-subtle sm:block">{b.tagline}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
