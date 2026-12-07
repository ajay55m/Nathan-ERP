"use client";

import { useSearchParams } from "next/navigation";
import { ProductListing } from "@/components/product/product-listing";
import { PageHeader } from "@/components/shared/page-header";
import { getCategory, products, searchProducts } from "@/lib/data";

export function ProductsBrowser() {
  const params = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const category = params.get("category") ?? "";
  const list = q ? searchProducts(q) : products;
  const initialCategories = getCategory(category) ? [category] : [];

  return (
    <>
      <PageHeader
        title={q ? `Results for “${q}”` : "All Products"}
        description={
          q
            ? `${list.length} product${list.length === 1 ? "" : "s"} match your search.`
            : "Explore our complete range of appliances and electricals from top brands."
        }
        crumbs={[{ label: q ? "Search" : "All Products" }]}
      />
      <div className="container-page py-8">
        <ProductListing
          key={`${q}|${category}`}
          products={list}
          showCategoryFilter
          initialCategories={initialCategories}
          emptyHint={
            q
              ? `We couldn't find "${q}". Try a brand (LG, Havells) or a category (fan, AC). You can also ask us on WhatsApp.`
              : undefined
          }
        />
      </div>
    </>
  );
}
