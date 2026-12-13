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
  /** Unsplash photo used on category cards */
  photo: string;
  /** Label for the capacity/size filter, e.g. "Screen size", "Capacity" */
  sizeLabel: string;
}

export interface Brand {
  name: string;
  slug: string;
  tagline: string;
  featured: boolean;
}

/**
 * Catalogue hierarchy: Brand → Category → Model.
 * A model can be replaced by a newer one (`supersededBy`); replaced models
 * stay reachable by URL but are hidden from listings.
 */
export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  /** Manufacturer model number, e.g. "43UT8050" */
  modelNumber: string;
  /** Year the model was launched */
  modelYear: number;
  /** Id of the newer model that replaces this one */
  supersededBy?: string;
  /** Headline size/capacity shown as a chip, e.g. "1.5 Ton", "43 inch", "8 kg" */
  capacity: string;
  /** Numeric part of `capacity`, used to sort the size filter */
  capacityValue: number;
  /** BEE star rating (1–5) where the product category is rated */
  energyRating: number | null;
  /** Short product type, e.g. "Split Inverter", "Front Load", "BLDC" */
  productType: string;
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
  /** Short note shown under the CTA, e.g. "Free installation" */
  note?: string;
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
