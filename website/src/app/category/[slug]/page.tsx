import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingSkeleton } from "@/components/product/listing-skeleton";
import { ProductListing } from "@/components/product/product-listing";
import { PageHeader } from "@/components/shared/page-header";
import { categories, getCategory, getProductsByCategory } from "@/lib/data";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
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
        crumbs={[{ label: "Products", href: "/products" }, { label: category.name }]}
      >
        <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border bg-white py-1 pl-1 pr-3.5 text-sm font-medium transition-colors",
                c.slug === category.slug
                  ? "border-primary bg-primary text-white"
                  : "text-slate-700 hover:border-primary/40 hover:text-primary",
              )}
              aria-current={c.slug === category.slug ? "page" : undefined}
            >
              <span className="grid size-7 place-items-center rounded-full" style={{ backgroundColor: c.tint }}>
                <Image src={c.image} alt="" width={20} height={20} unoptimized />
              </span>
              {c.shortName}
            </Link>
          ))}
        </div>
      </PageHeader>
      <div className="container-page py-8">
        <ProductListing key={category.slug} products={list} />
      </div>
    </>
  );
}
