export type CategorySlug =
  | "tvs"
  | "air-conditioners"
  | "refrigerators"
  | "washing-machines"
  | "fans"
  | "kitchen-appliances"
  | "lights"
  | "switches-wires";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  image: string;
  /** Unsplash photo used on category cards */
  photo: string;
  /** Tailwind-friendly hex used for tinted backgrounds */
  tint: string;
}

export interface Brand {
  name: string;
  slug: string;
  tagline: string;
  featured: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stock: number;
  featured: boolean;
  tags: string[];
  shortDescription: string;
  highlights: string[];
  specs: Record<string, string>;
  warranty: string;
  color: string;
  images: string[];
}

export interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  product: string;
  date: string;
}

export interface Banner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  theme: "blue" | "orange" | "navy";
}

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
  maxQuantity: number;
}
