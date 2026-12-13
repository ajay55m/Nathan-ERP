/**
 * Mock catalogue — the single data-access layer for the storefront.
 *
 * Data lives in src/data/*.json (Brand → Category → Model). When the ERP
 * catalogue API is ready, replace the JSON imports below with API calls and
 * keep these function signatures; pages and components only use this file.
 */
import bannersJson from "@/data/banners.json";
import brandsJson from "@/data/brands.json";
import categoriesJson from "@/data/categories.json";
import productsJson from "@/data/products.json";
import reviewsJson from "@/data/reviews.json";
import { discountPercent } from "@/lib/format";
import type { Banner, Brand, Category, Product, Review } from "@/types";

/** Every model, including ones replaced by a newer model. */
export const allProducts = productsJson as unknown as Product[];
/** Current models only — what listings, search and home rails show. */
export const products = allProducts.filter((p) => !p.supersededBy);
export const categories = categoriesJson as unknown as Category[];
export const brands = brandsJson as Brand[];
export const reviews = reviewsJson as Review[];
export const banners = bannersJson as unknown as Banner[];

export function getProduct(slug: string) {
  return allProducts.find((p) => p.slug === slug);
}

export function getProductById(id: string) {
  return allProducts.find((p) => p.id === id);
}

export function getProductsByIds(ids: string[]) {
  return ids.map(getProductById).filter((p): p is Product => Boolean(p));
}

/** The newer model that replaces `product`, if any. */
export function getSuccessor(product: Product) {
  return product.supersededBy ? getProductById(product.supersededBy) : undefined;
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getBrand(nameOrSlug: string) {
  const key = nameOrSlug.toLowerCase();
  return brands.find((b) => b.slug === key || b.name.toLowerCase() === key);
}

export function getProductsByCategory(slug: string) {
  return products.filter((p) => p.category === slug);
}

/** Brands that carry at least one current model in a category, A–Z. */
export function getBrandsForCategory(slug: string) {
  const names = new Set(getProductsByCategory(slug).map((p) => p.brand));
  return brands.filter((b) => names.has(b.name)).sort((a, b) => a.name.localeCompare(b.name));
}

export function countByCategory(slug: string) {
  return getProductsByCategory(slug).length;
}

export function getFeaturedProducts(limit = 8) {
  return products.filter((p) => p.featured).slice(0, limit);
}

/** Tagged best sellers first, then the most-reviewed in-stock models. */
export function getBestSellers(limit = 8) {
  return [...products]
    .filter((p) => p.inStock)
    .sort(
      (a, b) =>
        Number(b.tags.includes("Bestseller")) - Number(a.tags.includes("Bestseller")) ||
        b.reviewCount - a.reviewCount,
    )
    .slice(0, limit);
}

/** Newest model years first. */
export function getNewArrivals(limit = 8) {
  return [...products]
    .filter((p) => p.inStock)
    .sort((a, b) => b.modelYear - a.modelYear || Number(b.featured) - Number(a.featured))
    .slice(0, limit);
}

export function getTopDeals(limit = 4) {
  return [...products]
    .filter((p) => p.inStock)
    .sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp))
    .slice(0, limit);
}

/** Same category, closest in price, then other models from the same brand. */
export function getRelatedProducts(product: Product, limit = 4) {
  const sameCategory = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price));
  const sameBrand = products.filter(
    (p) => p.brand === product.brand && p.category !== product.category && p.id !== product.id,
  );
  return [...sameCategory, ...sameBrand].slice(0, limit);
}

export function searchProducts(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products.filter((p) => {
    const category = getCategory(p.category);
    const haystack = [
      p.name,
      p.brand,
      p.modelNumber,
      p.productType,
      p.capacity,
      category?.name,
      category?.shortName,
      ...p.tags,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}
