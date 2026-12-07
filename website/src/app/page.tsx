import Link from "next/link";
import { ArrowRight, CreditCard, Headset, Store } from "lucide-react";
import { CategoryCard } from "@/components/category/category-card";
import { BrandStrip } from "@/components/home/brand-strip";
import { CustomerReviews } from "@/components/home/customer-reviews";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { StoreLocation } from "@/components/home/store-location";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import {
  banners,
  brands,
  categories,
  getFeaturedProducts,
  getProductsByCategory,
  products,
  reviews,
} from "@/lib/data";
import { discountPercent } from "@/lib/format";

export default function HomePage() {
  const featured = getFeaturedProducts(8);
  const topDeals = [...products]
    .filter((p) => p.inStock)
    .sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp))
    .slice(0, 4);

  return (
    <div className="space-y-14 pb-16 sm:space-y-20">
      {/* Hero */}
      <div className="container-page pt-4 sm:pt-6">
        <HeroCarousel banners={banners} />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-600 sm:gap-4 sm:text-sm">
          {[
            { icon: CreditCard, text: "No Cost EMI on ₹10,000+" },
            { icon: Headset, text: "Expert advice, call or WhatsApp" },
            { icon: Store, text: "Wholesale rates for shops" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex flex-col items-center justify-center gap-1.5 rounded-xl border bg-white px-2 py-3 sm:flex-row sm:gap-2">
              <Icon className="size-4.5 shrink-0 text-primary" />
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="container-page">
        <SectionHeading
          eyebrow="Browse"
          title="Shop by category"
          description="Everything for your home and electrical work, under one roof."
          href="/products"
          linkLabel="All products"
        />
        <div className="grid grid-cols-4 gap-2 sm:gap-4 lg:grid-cols-8">
          {categories.map((c) => (
            <CategoryCard key={c.slug} category={c} count={getProductsByCategory(c.slug).length} />
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-page">
        <SectionHeading
          eyebrow="Handpicked"
          title="Featured products"
          description="Best-selling models our customers love, at our best local prices."
          href="/products"
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
      </section>

      {/* Promo tiles */}
      <section className="container-page grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-navy to-primary p-7 text-white sm:p-9">
          <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">For electricians &amp; retailers</p>
          <h3 className="mt-2 max-w-sm font-heading text-2xl font-bold sm:text-3xl">Get dealer pricing on bulk orders</h3>
          <p className="mt-2 max-w-sm text-sm text-blue-100">
            Wires, switches, MCBs, fans & lights at wholesale rates with GST billing and quick dispatch.
          </p>
          <Button asChild variant="accent" size="lg" className="mt-6">
            <Link href="/dealer">
              Send enquiry <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-50 to-amber-100 p-7 sm:p-9">
          <div className="absolute -bottom-12 -right-12 size-52 rounded-full bg-brand-orange/15" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange-dark">Top deals this week</p>
          <h3 className="mt-2 max-w-sm font-heading text-2xl font-bold text-brand-navy sm:text-3xl">
            Up to {discountPercent(topDeals[0].price, topDeals[0].mrp)}% off on top brands
          </h3>
          <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
            {topDeals.slice(0, 3).map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`} className="line-clamp-1 hover:text-primary">
                  <span className="font-semibold text-brand-orange-dark">{discountPercent(p.price, p.mrp)}% off</span> · {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-6">
            <Link href="/products">
              Shop deals <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      {/* Brands */}
      <section className="container-page">
        <SectionHeading eyebrow="Authorised dealer" title="Top brands we carry" align="center" />
        <BrandStrip brands={brands.filter((b) => b.featured)} />
      </section>

      {/* Why us */}
      <section className="bg-gradient-to-b from-blue-50/70 to-transparent py-14 sm:py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="Why Nathan Agencies"
            title="Shop with confidence"
            description="The trust of a local store with the convenience of shopping online."
            align="center"
          />
          <WhyChooseUs />
        </div>
      </section>

      {/* Reviews */}
      <section className="container-page">
        <SectionHeading
          eyebrow="Happy customers"
          title="What our customers say"
          description="Sample reviews from families and shop owners across Kanyakumari district."
        />
        <CustomerReviews reviews={reviews} />
      </section>

      {/* Location */}
      <section className="container-page">
        <StoreLocation />
      </section>
    </div>
  );
}
