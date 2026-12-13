import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Tag,
  Truck,
  Wrench,
} from "lucide-react";
import { EmiNote } from "@/components/shop/emi-note";
import { PincodeCheck } from "@/components/shop/pincode-check";
import { PriceBlock } from "@/components/shop/price-block";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductGrid } from "@/components/shop/product-rail";
import { PurchasePanel } from "@/components/shop/purchase-panel";
import { RatingStars } from "@/components/shop/rating";
import { SpecChips } from "@/components/shop/spec-chips";
import { Breadcrumbs } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { allProducts, getCategory, getProduct, getRelatedProducts, getSuccessor } from "@/lib/data";
import { formatINR, formatNumber } from "@/lib/format";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return allProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.brand} ${product.modelNumber} – ${product.capacity} ${product.productType}`,
    description: `${product.shortDescription} ${formatINR(product.price)} at Nathan Agencies, Thuckalay.`,
    openGraph: { images: [product.images[0]] },
  };
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

const INSTALL_CATEGORIES = ["air-conditioners", "tvs", "washing-machines", "refrigerators", "fans"];

async function ProductContent({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category)!;
  const successor = getSuccessor(product);
  const related = getRelatedProducts(product, 4);
  const needsInstall = INSTALL_CATEGORIES.includes(product.category);

  const specRows: [string, string][] = [
    ["Brand", product.brand],
    ["Model number", product.modelNumber],
    ["Model year", String(product.modelYear)],
    ...Object.entries(product.specs),
  ];

  return (
    <div className="pb-16">
      <div className="container-page pt-4 sm:pt-6">
        <Breadcrumbs
          items={[
            { label: category.name, href: `/category/${category.slug}` },
            { label: product.brand, href: `/products?category=${category.slug}&brand=${encodeURIComponent(product.brand)}` },
            { label: product.modelNumber },
          ]}
        />
      </div>

      {successor && (
        <div className="container-page mt-4">
          <div className="flex flex-col gap-3 rounded-card border border-border-strong bg-surface p-4 sm:flex-row sm:items-center">
            <CircleAlert className="size-5 shrink-0 text-ink" aria-hidden="true" />
            <p className="flex-1 text-small text-ink">
              <span className="font-semibold">A newer model is available.</span> {product.brand} has replaced the{" "}
              {product.modelNumber} ({product.modelYear}) with the {successor.modelNumber} ({successor.modelYear}).
            </p>
            <Link
              href={`/product/${successor.slug}`}
              className="inline-flex h-11 items-center gap-1.5 text-small font-semibold text-primary hover:underline"
            >
              See {successor.modelNumber} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <div className="container-page mt-4 grid gap-8 sm:mt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
          <p className="mt-2 text-center text-caption text-ink-subtle md:pr-24">
            Illustrative photos – the actual {product.brand} model may look different.
          </p>
        </div>

        {/* Buy box */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="uppercase tracking-wider">
              {product.brand}
            </Badge>
            <Badge variant="outline">{product.modelYear} model</Badge>
            {product.tags.map((t) => (
              <Badge key={t} variant={t === "Top Deal" ? "offer" : "outline"}>
                {t}
              </Badge>
            ))}
          </div>

          <h1 className="mt-3 text-h1 font-bold leading-tight tracking-tight sm:text-h1-lg">{product.name}</h1>
          <p className="price mt-1 text-small text-ink-muted">Model {product.modelNumber}</p>

          <a href="#reviews-summary" className="mt-3 inline-flex min-h-8 items-center gap-2 text-small">
            <RatingStars rating={product.rating} />
            <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
            <span className="text-ink-muted">({formatNumber(product.reviewCount)} ratings)</span>
          </a>

          <SpecChips product={product} className="mt-4" />

          <div className="mt-6 border-t pt-6">
            <PriceBlock price={product.price} mrp={product.mrp} size="lg" showSavings />
            <EmiNote price={product.price} detailed className="mt-3 text-small" />
            <p className="mt-3 flex items-center gap-2 text-small font-medium">
              {product.inStock ? (
                <>
                  <PackageCheck className="size-4.5 text-success" aria-hidden="true" />
                  <span className="text-success">In stock at our Thuckalay store</span>
                </>
              ) : (
                <>
                  <CircleAlert className="size-4.5 text-primary" aria-hidden="true" />
                  <span className="text-primary">Out of stock – ask us for the arrival date</span>
                </>
              )}
            </p>
          </div>

          <ul className="mt-6 space-y-2 rounded-card bg-surface-subtle p-4 text-small text-ink" aria-label="Offers">
            {[
              "Extra ₹500 off on UPI payments above ₹10,000",
              "Exchange your old appliance at the store for extra value",
              `Free delivery within ${site.freeDeliveryRadiusKm} km of Thuckalay`,
            ].map((o) => (
              <li key={o} className="flex gap-2">
                <Tag className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" /> {o}
              </li>
            ))}
            <li className="pl-6 text-caption text-ink-subtle">Sample offers – confirm at the store.</li>
          </ul>

          <PincodeCheck className="mt-6" />

          <div className="mt-6">
            <PurchasePanel product={product} />
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: BadgeCheck, text: "100% genuine" },
              { icon: ShieldCheck, text: "Brand warranty" },
              { icon: Truck, text: "Free local delivery" },
              needsInstall ? { icon: Wrench, text: "Installation support" } : { icon: RotateCcw, text: "7-day replacement" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex flex-col items-center gap-2 rounded-card border p-3 text-center text-caption font-medium text-ink">
                <Icon className="size-5 text-ink-muted" aria-hidden="true" strokeWidth={1.75} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Details */}
      <div className="container-page mt-12 grid gap-6 sm:mt-16 lg:grid-cols-[1fr_380px] lg:gap-8">
        <div className="space-y-6">
          <section className="rounded-card border bg-surface p-5 sm:p-8" aria-labelledby="highlights">
            <h2 id="highlights" className="text-h2 font-bold">
              Highlights
            </h2>
            <p className="mt-2 text-body text-ink-muted">{product.shortDescription}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-body text-ink">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success-soft text-success">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-card border bg-surface p-5 sm:p-8" aria-labelledby="specs">
            <h2 id="specs" className="text-h2 font-bold">
              Specifications
            </h2>
            <table className="mt-5 w-full border-collapse text-small">
              <caption className="sr-only">Specifications of {product.name}</caption>
              <tbody>
                {specRows.map(([k, v]) => (
                  <tr key={k} className="border-b last:border-0">
                    <th scope="row" className="w-2/5 py-3 pr-4 text-left align-top font-normal text-ink-muted">
                      {k}
                    </th>
                    <td className="py-3 align-top font-medium text-ink">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-card border bg-surface p-5 sm:p-6" aria-labelledby="warranty">
            <h2 id="warranty" className="flex items-center gap-2 text-h3 font-bold">
              <ShieldCheck className="size-5" aria-hidden="true" /> Warranty
            </h2>
            <p className="mt-2 text-small text-ink">{product.warranty}</p>
            <p className="mt-2 text-caption text-ink-muted">
              Keep your GST invoice. We register your warranty and help with service claims at the brand service centre.
            </p>
          </section>
          <section className="rounded-card border bg-surface p-5 sm:p-6" aria-labelledby="delivery">
            <h2 id="delivery" className="flex items-center gap-2 text-h3 font-bold">
              <Truck className="size-5" aria-hidden="true" /> Delivery {needsInstall && "& installation"}
            </h2>
            <p className="mt-2 text-small text-ink">
              Free delivery within {site.freeDeliveryRadiusKm} km of Thuckalay, usually the same or next day.
            </p>
            {needsInstall && (
              <p className="mt-2 text-small text-ink">
                Installation and demo arranged with brand-authorised technicians after delivery.
              </p>
            )}
            <Link href="/policies#delivery" className="mt-3 inline-flex h-11 items-center text-small font-semibold text-primary hover:underline">
              Delivery &amp; return policy
            </Link>
          </section>
          <section id="reviews-summary" className="rounded-card border bg-surface p-5 sm:p-6" aria-labelledby="ratings">
            <h2 id="ratings" className="text-h3 font-bold">
              Customer ratings
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="price font-heading text-[40px] font-bold leading-none">{product.rating.toFixed(1)}</span>
              <span>
                <RatingStars rating={product.rating} size="md" />
                <span className="mt-1 block text-caption text-ink-muted">
                  {formatNumber(product.reviewCount)} ratings across online stores
                </span>
              </span>
            </div>
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="container-page mt-12 sm:mt-16">
          <SectionHeading
            eyebrow="Compare before you buy"
            title={`Similar ${category.shortName.toLowerCase()}`}
            href={`/category/${category.slug}`}
            linkLabel={`All ${category.shortName}`}
          />
          <ProductGrid products={related} columns={4} />
        </section>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <Skeleton className="aspect-square rounded-card" />
      <div className="space-y-4">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="h-9" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-6 w-1/2 rounded-full" />
        <Skeleton className="h-24 rounded-card" />
        <Skeleton className="h-28 rounded-card" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </div>
    </div>
  );
}
