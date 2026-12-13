"use client";

import { useSearchParams } from "next/navigation";
import { ProductListing } from "@/components/shop/product-listing";
import { PageHeader } from "@/components/shared/page-header";
import { getBrand, getCategory, products, searchProducts } from "@/lib/data";

/** /products — all models, search results (?q=), with optional ?category= and ?brand= presets. */
export function ProductsBrowser() {
  const params = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const category = getCategory(params.get("category") ?? "");
  const brand = getBrand(params.get("brand") ?? "");
  const list = q ? searchProducts(q) : products;

  const title = q
    ? `Results for “${q}”`
    : brand && category
      ? `${brand.name} ${category.name}`
      : brand
        ? `${brand.name} products`
        : "All products";

  return (
    <>
      <PageHeader
        title={title}
        description={
          q
            ? `${list.length} model${list.length === 1 ? "" : "s"} match your search.`
            : brand
              ? brand.tagline
              : "Every current model we stock, from top brands."
        }
        crumbs={[{ label: q ? "Search" : "All products" }]}
      />
      <div className="container-page py-6 sm:py-8">
        <ProductListing
          key={`${q}|${category?.slug ?? ""}|${brand?.name ?? ""}`}
          products={list}
          showCategoryFilter
          initialCategories={category ? [category.slug] : []}
          initialBrands={brand ? [brand.name] : []}
          emptyHint={
            q
              ? `We couldn't find “${q}”. Try a brand (LG, Voltas), a size (1.5 Ton, 55 inch) or a model number — or ask us on WhatsApp.`
              : undefined
          }
        />
      </div>
    </>
  );
}
