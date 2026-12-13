import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/shop/category-icon";
import { ProductListing } from "@/components/shop/product-listing";
import { ListingSkeleton } from "@/components/shop/states";
import { PageHeader } from "@/components/shared/page-header";
import { categories, getCategory, getProductsByCategory } from "@/lib/data";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return { title: category.name, description: category.description };
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<PageProps<"/category/[slug]">, "params">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const list = getProductsByCategory(category.slug);

  return (
    <>
      <PageHeader
        title={category.name}
        description={category.description}
        crumbs={[{ label: "All products", href: "/products" }, { label: category.name }]}
      >
        <nav aria-label="Categories" className="no-scrollbar -mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2 sm:flex-wrap">
            {categories.map((c) => {
              const current = c.slug === category.slug;
              return (
                <li key={c.slug} className="shrink-0">
                  <Link
                    href={`/category/${c.slug}`}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-full border pl-1.5 pr-4 text-small font-medium transition-colors",
                      current
                        ? "border-ink bg-ink text-surface"
                        : "border-border-strong bg-surface text-ink hover:border-ink-subtle",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 place-items-center rounded-full",
                        current ? "bg-surface/15" : "bg-surface-subtle",
                      )}
                    >
                      <CategoryIcon slug={c.slug} className="size-4" />
                    </span>
                    {c.shortName}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </PageHeader>
      <div className="container-page py-6 sm:py-8">
        <ProductListing key={category.slug} products={list} sizeLabel={category.sizeLabel} />
      </div>
    </>
  );
}
