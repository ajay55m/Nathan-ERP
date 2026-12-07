import bannersJson from "@/data/banners.json";
import brandsJson from "@/data/brands.json";
import categoriesJson from "@/data/categories.json";
import productsJson from "@/data/products.json";
import reviewsJson from "@/data/reviews.json";
import type { Banner, Brand, Category, Product, Review } from "@/types";

export const products = productsJson as unknown as Product[];
export const categories = categoriesJson as unknown as Category[];
export const brands = brandsJson as Brand[];
export const reviews = reviewsJson as Review[];
export const banners = bannersJson as unknown as Banner[];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getProductsByCategory(slug: string) {
  return products.filter((p) => p.category === slug);
}

export function getFeaturedProducts(limit = 8) {
  return products.filter((p) => p.featured).slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4) {
  const sameCategory = products.filter(
    (p) => p.category === product.category && p.id !== product.id,
  );
  const sameBrand = products.filter(
    (p) =>
      p.brand === product.brand &&
      p.category !== product.category &&
      p.id !== product.id,
  );
  return [...sameCategory, ...sameBrand].slice(0, limit);
}

export function searchProducts(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products.filter((p) => {
    const category = getCategory(p.category);
    const haystack =
      `${p.name} ${p.brand} ${category?.name ?? ""} ${category?.shortName ?? ""} ${p.tags.join(" ")}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}
