import Link from "next/link";
import { CategoryIcon } from "@/components/shop/category-icon";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

/** Icon tile for "Shop by category". Light and fast – no photos to load. */
export function CategoryTile({
  category,
  count,
  className,
}: {
  category: Category;
  count?: number;
  className?: string;
}) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className={cn(
        "group flex flex-col items-center gap-3 rounded-card border bg-surface px-2 py-5 text-center transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card-hover sm:py-6",
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-full bg-surface-subtle text-ink transition-colors duration-200 group-hover:bg-primary-soft group-hover:text-primary sm:size-16">
        <CategoryIcon slug={category.slug} className="size-7 sm:size-8" />
      </span>
      <span>
        <span className="block text-small font-semibold text-ink">{category.shortName}</span>
        {count !== undefined && (
          <span className="price mt-0.5 block text-caption text-ink-subtle">{count} models</span>
        )}
      </span>
    </Link>
  );
}
