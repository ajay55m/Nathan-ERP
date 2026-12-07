import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export function CategoryCard({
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
        "group relative flex flex-col items-center overflow-hidden rounded-2xl border bg-card p-3 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5 sm:p-4 max-sm:rounded-xl max-sm:p-1.5",
        className,
      )}
    >
      <div
        className="relative mb-2 aspect-square w-full overflow-hidden rounded-xl sm:mb-3"
        style={{ backgroundColor: category.tint }}
      >
        <Image
          src={category.photo}
          alt=""
          fill
          sizes="(min-width: 1024px) 12vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <h3 className="text-[11px] font-semibold leading-tight text-foreground sm:text-[15px]">
        {category.shortName}
      </h3>
      {count !== undefined && (
        <p className="mt-0.5 hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
          {count} products
          <ArrowRight className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        </p>
      )}
    </Link>
  );
}
