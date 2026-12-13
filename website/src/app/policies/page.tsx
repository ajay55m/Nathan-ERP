import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { EMI_MIN_PRICE, EMI_MONTHS, formatINR } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery, Warranty, Returns & EMI",
  description: `How delivery, installation, warranty, replacements and EMI work at ${site.name}, Thuckalay.`,
};

const sections = [
  {
    id: "delivery",
    icon: Truck,
    title: "Delivery & installation",
    points: [
      `Free delivery within ${site.freeDeliveryRadiusKm} km of our Thuckalay store on orders above ${formatINR(site.freeDeliveryMin)}.`,
      "Most local orders reach you the same day or the next day. We call before we arrive.",
      "Pick a delivery date and a morning, afternoon or evening slot at checkout. Sunday deliveries are morning only.",
      "For larger appliances (TVs, ACs, refrigerators, washing machines) we arrange installation and demo with brand-authorised technicians.",
      "Outside our local area? Message us on WhatsApp and we'll confirm delivery charges and timing.",
    ],
  },
  {
    id: "warranty",
    icon: ShieldCheck,
    title: "Warranty",
    points: [
      "Every product is genuine and sold with a GST invoice and the full manufacturer warranty.",
      "Warranty terms (period, parts covered) are set by the brand and listed on each product page.",
      "Keep your invoice safe. We help register your warranty and coordinate service claims with the brand service centre.",
    ],
  },
  {
    id: "returns",
    icon: RotateCcw,
    title: "Replacement & returns",
    points: [
      "If a product arrives damaged or defective, tell us within 7 days of delivery and we'll arrange a replacement.",
      "Keep the original box, accessories and invoice until installation is complete.",
      "Defects after installation are handled under the brand warranty, with our help.",
    ],
  },
  {
    id: "emi",
    icon: CreditCard,
    title: "EMI",
    points: [
      `EMI is available on products priced ${formatINR(EMI_MIN_PRICE)} and above.`,
      `The “EMI from ₹X/month” figure on product pages is an estimate over ${EMI_MONTHS} months. The final amount depends on your bank or card and its interest and processing fees.`,
      "Ask at the store about EMI on credit cards and consumer-durable finance.",
    ],
  },
];

export default function PoliciesPage() {
  return (
    <>
      <PageHeader
        title="Delivery, warranty, returns & EMI"
        description="How buying from Nathan Agencies works, in plain words."
        crumbs={[{ label: "Policies" }]}
      />
      <div className="container-page grid gap-8 py-10 pb-16 lg:grid-cols-[220px_1fr] lg:gap-12">
        <nav aria-label="On this page" className="min-w-0 lg:sticky lg:top-32 lg:self-start">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  className="flex h-11 items-center gap-2 rounded-full border bg-surface px-4 text-small font-medium text-ink hover:bg-surface-subtle lg:rounded-control lg:border-0 lg:bg-transparent lg:px-3"
                >
                  <s.icon className="size-4 text-ink-muted" aria-hidden="true" />
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 max-w-3xl space-y-6">
          <p className="rounded-card border border-dashed border-border-strong bg-surface p-4 text-small text-ink-muted">
            <span className="font-semibold text-ink">Draft:</span> this summary is based on what the store currently offers. Please
            confirm the details with the owner before launch.
          </p>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-36 rounded-card border bg-surface p-5 sm:p-8" aria-labelledby={`${s.id}-title`}>
              <h2 id={`${s.id}-title`} className="flex items-center gap-3 text-h2 font-bold">
                <span className="grid size-10 place-items-center rounded-control bg-surface-subtle">
                  <s.icon className="size-5" aria-hidden="true" />
                </span>
                {s.title}
              </h2>
              <ul className="mt-5 list-disc space-y-3 pl-5 text-body text-ink marker:text-ink-subtle">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          ))}
          <div className="flex flex-col gap-3 rounded-card bg-ink p-6 text-surface sm:flex-row sm:items-center sm:justify-between">
            <p className="text-body font-semibold">Still have a question? We&apos;re happy to help.</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="whatsapp">
                <a href={whatsappLink("Hi Nathan Agencies, I have a question about delivery / warranty.")} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              </Button>
              <Button asChild variant="inverse">
                <Link href="/contact">Contact the store</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
