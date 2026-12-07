import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  BadgeCheck,
  Check,
  CreditCard,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Tag,
  Truck,
  Wrench,
} from "lucide-react";
import { PriceTag } from "@/components/product/price-tag";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { RatingStars } from "@/components/product/rating-stars";
import { Breadcrumbs } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCategory, getProduct, getRelatedProducts, products } from "@/lib/data";
import { emiPerMonth, EMI_MONTHS, formatINR, formatNumber, isEmiEligible } from "@/lib/format";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription,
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

async function ProductContent({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category)!;
  const related = getRelatedProducts(product, 4);
  const emi = isEmiEligible(product.price);
  const needsInstall = ["air-conditioners", "tvs", "washing-machines", "fans"].includes(product.category);

  return (
    <div className="pb-16">
      <div className="container-page pt-5">
        <Breadcrumbs
          items={[
            { label: category.name, href: `/category/${category.slug}` },
            { label: product.name },
          ]}
        />
      </div>

      <div className="container-page mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
          <p className="mt-2 text-center text-xs text-muted-foreground md:pl-24">
            Illustrative photos – the actual {product.brand} model may look different.
          </p>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="h-6 font-bold uppercase tracking-wider text-primary">
              {product.brand}
            </Badge>
            {product.tags.map((t) => (
              <Badge key={t} variant="outline" className="h-6 border-orange-200 bg-orange-50 text-brand-orange-dark">
                {t}
              </Badge>
            ))}
          </div>

          <h1 className="mt-3 font-heading text-2xl font-bold leading-snug text-brand-navy sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <RatingStars rating={product.rating} size="md" />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">{formatNumber(product.reviewCount)} ratings</span>
          </div>

          <p className="mt-4 text-slate-600">{product.shortDescription}</p>

          <div className="mt-5 rounded-2xl border bg-white p-5">
            <PriceTag price={product.price} mrp={product.mrp} size="lg" showSavings />
            <div className="mt-4 flex flex-wrap gap-2">
              {emi && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-primary ring-1 ring-primary/15">
                  <CreditCard className="size-4" />
                  EMI available · No Cost EMI from {formatINR(emiPerMonth(product.price))}/mo for {EMI_MONTHS} months
                </span>
              )}
              {product.inStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <PackageCheck className="size-4" />
                  {product.stock <= 5 ? `Only ${product.stock} left in store` : "In stock at Thuckalay store"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                  Currently out of stock – enquire for arrival date
                </span>
              )}
            </div>
          </div>

          {/* Offers */}
          <div className="mt-5">
            <h2 className="mb-2 text-sm font-bold text-brand-navy">Available offers (sample)</h2>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {[
                "Extra ₹500 off on UPI payments above ₹10,000",
                "Exchange your old appliance – get up to ₹3,000 extra value at the store",
                "Free delivery within 15 km of Thuckalay",
              ].map((o) => (
                <li key={o} className="flex gap-2">
                  <Tag className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {o}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <PurchasePanel product={product} />
          </div>

          {/* Trust row */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: BadgeCheck, text: "100% Genuine" },
              { icon: ShieldCheck, text: "Brand Warranty" },
              { icon: Truck, text: "Free Local Delivery" },
              needsInstall
                ? { icon: Wrench, text: "Installation Support" }
                : { icon: RotateCcw, text: "7-day Replacement" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center gap-1.5 rounded-xl border bg-white p-3 text-center text-xs font-medium text-slate-700">
                <Icon className="size-5 text-primary" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Details tabs */}
      <div className="container-page mt-12">
        <Tabs defaultValue="specs" className="gap-0">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-auto">
            <TabsTrigger value="specs" className="px-3 py-2 text-[13px] sm:px-4 sm:text-sm">Specifications</TabsTrigger>
            <TabsTrigger value="highlights" className="px-3 py-2 text-[13px] sm:px-4 sm:text-sm">Highlights</TabsTrigger>
            <TabsTrigger value="warranty" className="px-3 py-2 text-[13px] sm:px-4 sm:text-sm">Warranty &amp; Delivery</TabsTrigger>
          </TabsList>
          <div className="mt-4 rounded-2xl border bg-white p-5 sm:p-7">
            <TabsContent value="specs">
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-navy">Key specifications</h2>
              <dl className="grid overflow-hidden rounded-xl border sm:grid-cols-2">
                {Object.entries(product.specs).map(([k, v], i) => (
                  <div
                    key={k}
                    className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b px-4 py-3 text-sm ${
                      Math.floor(i / 2) % 2 === 0 ? "bg-slate-50/70" : "bg-white"
                    }`}
                  >
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium text-foreground">{v}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-3 text-sm">
                  <dt className="text-muted-foreground">Brand</dt>
                  <dd className="font-medium text-foreground">{product.brand}</dd>
                </div>
              </dl>
            </TabsContent>
            <TabsContent value="highlights">
              <h2 className="mb-4 font-heading text-lg font-bold text-brand-navy">Why you&apos;ll love it</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                      <Check className="size-3.5" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </TabsContent>
            <TabsContent value="warranty">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <ShieldCheck className="size-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="font-semibold text-brand-navy">Warranty</h3>
                    <p className="mt-1 text-sm text-slate-600">{product.warranty}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Keep your GST invoice – we help you register and claim warranty with the brand service centre.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Truck className="size-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="font-semibold text-brand-navy">Delivery {needsInstall && "& installation"}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Free delivery within 15 km of Thuckalay, usually same or next day.
                      {needsInstall && " Installation/demo arranged through brand-authorised technicians."}
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {related.length > 0 && (
        <section className="container-page mt-14">
          <SectionHeading
            eyebrow="You may also like"
            title="Related products"
            href={`/category/${category.slug}`}
            linkLabel={`More ${category.shortName}`}
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
      <div className="space-y-4">
        <div className="h-6 w-24 animate-pulse rounded bg-slate-100" />
        <div className="h-9 animate-pulse rounded bg-slate-100" />
        <div className="h-9 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}
