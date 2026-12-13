import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Handshake, HeartHandshake, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { brands, categories, products } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Nathan Agencies is an electrical and home appliance dealer in Thuckalay, Kanyakumari, serving retail customers and supplying local shops.",
};

const values = [
  { icon: ShieldCheck, title: "Honest advice", text: "We recommend what fits your room, family and budget – not just the costliest model." },
  { icon: HeartHandshake, title: "Service after sale", text: "From installation to warranty claims, we stay with you long after the bill." },
  { icon: Handshake, title: "Partner to local shops", text: "Reliable supply and fair wholesale rates for electricians and retailers." },
  { icon: Sparkles, title: "Latest technology", text: "Energy-efficient inverter, BLDC and smart products from leading brands." },
];

export default function AboutPage() {
  const stats = [
    { value: `${brands.length}+`, label: "Trusted brands" },
    { value: `${categories.length}`, label: "Product categories" },
    { value: `${products.length}+`, label: "Models online" },
    { value: "15 km", label: "Free delivery radius" },
  ];

  return (
    <>
      <PageHeader
        title="About Nathan Agencies"
        description="Your neighbourhood electricals and home appliance store in Thuckalay."
        crumbs={[{ label: "About Us" }]}
      />

      <section className="container-page grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="text-caption font-bold uppercase tracking-[0.18em] text-ink-muted">Our story</p>
          <h2 className="mt-2 text-h2 sm:text-h2-lg font-bold text-ink">
            Powering homes and businesses across Kanyakumari
          </h2>
          <div className="mt-4 space-y-4 text-ink-muted">
            {/* Placeholder copy – replace with the store's own history and milestones. */}
            <p>
              Nathan Agencies is a family-run electrical and home appliance dealer located near the Head Post Office in Thuckalay. We help families choose the right TV, AC, refrigerator or washing machine, and we supply wires, switches, fans and lights to homes, electricians and building projects.
            </p>
            <p>
              Alongside retail, we are a wholesale supplier to electrical shops and appliance retailers in and around Thuckalay, Marthandam, Kuzhithurai and Nagercoil – with GST billing, dependable stock and quick dispatch.
            </p>
            <p>
              This website brings the same trusted service online: browse genuine products, compare prices, and order for free local delivery – or simply message us on WhatsApp.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/products">
                Shop products <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">
                <MapPin /> Visit the store
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-card border bg-surface p-6 sm:p-8">
              <p className="price font-heading text-display font-extrabold text-ink">{s.value}</p>
              <p className="mt-1 text-small text-ink-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface-subtle py-12 lg:py-16">
        <div className="container-page">
          <SectionHeading eyebrow="What we stand for" title="Our values" align="center" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border bg-surface p-6 transition-shadow hover:shadow-card-hover">
                <Icon className="size-7 text-ink" aria-hidden="true" strokeWidth={1.75} />
                <h3 className="mt-4 text-h3 font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-small text-ink-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 pb-16 lg:py-16">
        <SectionHeading eyebrow="The Nathan promise" title="Why customers choose us" align="center" />
        <WhyChooseUs />
      </section>
    </>
  );
}
