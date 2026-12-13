import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { CustomerReviews } from "@/components/home/customer-reviews";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { StoreLocation } from "@/components/home/store-location";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { BrandStrip } from "@/components/shop/brand-strip";
import { CategoryTile } from "@/components/shop/category-tile";
import { ProductRail } from "@/components/shop/product-rail";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import {
  banners,
  brands,
  categories,
  countByCategory,
  getBestSellers,
  getNewArrivals,
  reviews,
} from "@/lib/data";

export default function HomePage() {
  const bestSellers = getBestSellers(8);
  const bestIds = new Set(bestSellers.slice(0, 4).map((p) => p.id));
  // Avoid showing the same models twice in a row.
  const newArrivals = getNewArrivals(12)
    .filter((p) => !bestIds.has(p.id))
    .slice(0, 4);

  return (
    <>
      <h1 className="sr-only">Nathan Agencies – home appliances and electricals in Thuckalay</h1>

      {/* Hero */}
      <div className="container-page pt-4 sm:pt-8">
        <HeroCarousel banners={banners} />
      </div>

      {/* Categories */}
      <section className="container-page section-y">
        <SectionHeading
          title="Shop by category"
          description="From fans and mixers to side-by-side refrigerators."
          href="/products"
          linkLabel="All products"
        />
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-8">
          {categories.map((c) => (
            <li key={c.slug}>
              <CategoryTile category={c} count={countByCategory(c.slug)} className="h-full" />
            </li>
          ))}
        </ul>
      </section>

      {/* Best sellers */}
      <section className="container-page pb-12 sm:pb-16">
        <SectionHeading
          eyebrow="Most bought in Kanyakumari"
          title="Best sellers"
          href="/products"
        />
        <ProductRail products={bestSellers.slice(0, 4)} />
      </section>

      {/* Brands */}
      <section className="border-y bg-surface">
        <div className="container-page section-y">
          <SectionHeading
            eyebrow="Authorised dealer"
            title="Top brands, all under one roof"
            align="center"
          />
          <BrandStrip brands={brands.filter((b) => b.featured).slice(0, 12)} />
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page section-y">
        <SectionHeading
          eyebrow="Latest models"
          title="New arrivals"
          description="Newer models replace older ones as soon as brands launch them."
          href="/products"
          linkLabel="See all models"
        />
        <ProductRail products={newArrivals} />
      </section>

      {/* Why buy from us */}
      <section className="container-page pb-12 sm:pb-16">
        <SectionHeading eyebrow="Why Nathan Agencies" title="Why families buy from us" />
        <WhyChooseUs />
      </section>

      {/* Dealer band */}
      <section className="container-page pb-12 sm:pb-16">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-ink p-8 text-surface sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.14em] text-border-strong">
              <Store className="size-4" aria-hidden="true" /> For shops &amp; electricians
            </p>
            <h2 className="mt-2 text-h2 font-bold text-surface sm:text-h2-lg">Dealer pricing on bulk orders</h2>
            <p className="mt-2 text-body text-border-strong">
              Wires, switches, fans and lights at wholesale rates with GST billing. Dealer login is coming soon.
            </p>
          </div>
          <Button asChild variant="inverse" size="lg">
            <Link href="/dealer">
              Send an enquiry <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      {/* Reviews */}
      <section className="container-page pb-12 sm:pb-16">
        <SectionHeading eyebrow="Customer stories" title="What our customers say" />
        <CustomerReviews reviews={reviews} />
      </section>

      {/* Store */}
      <section className="container-page pb-16 sm:pb-24">
        <StoreLocation />
      </section>
    </>
  );
}
