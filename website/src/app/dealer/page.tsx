import type { Metadata } from "next";
import { BadgeIndianRupee, FileText, Phone, Truck, Users } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { brands } from "@/lib/data";
import { site, whatsappLink } from "@/lib/site";
import { DealerForm } from "./dealer-form";

export const metadata: Metadata = {
  title: "Dealer & Bulk Order Enquiry",
  description:
    "Wholesale pricing on wires, switches, fans, lights and appliances for electrical shops, contractors and retailers in Kanyakumari district.",
};

const benefits = [
  { icon: BadgeIndianRupee, title: "Wholesale price slabs", text: "Better rates as your monthly volume grows." },
  { icon: FileText, title: "GST invoice", text: "Claim input tax credit on every purchase." },
  { icon: Truck, title: "Quick dispatch", text: "Same-day dispatch to shops across Kanyakumari district." },
  { icon: Users, title: "Dedicated support", text: "One point of contact for orders, returns & warranty." },
];

export default function DealerPage() {
  return (
    <>
      <PageHeader
        title="Dealer & bulk order enquiry"
        description="Run an electrical shop, appliance store or contracting business? Get wholesale pricing from Nathan Agencies."
        crumbs={[{ label: "Dealer Enquiry" }]}
      />
      <div className="container-page grid gap-8 py-10 pb-16 lg:grid-cols-[1fr_340px]">
        <DealerForm />

        <aside className="space-y-5 lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-3xl bg-gradient-to-br from-brand-navy to-primary p-6 text-white">
            <h2 className="font-heading text-lg font-bold">Why partner with us</h2>
            <ul className="mt-5 space-y-4">
              {benefits.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-orange">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{title}</span>
                    <span className="text-sm text-blue-100/80">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border bg-white p-6">
            <h2 className="font-heading font-bold text-brand-navy">Brands we supply</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {brands.map((b) => (
                <span key={b.slug} className="rounded-full border bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                  {b.name}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border bg-white p-6">
            <h2 className="font-heading font-bold text-brand-navy">Prefer to talk?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Our wholesale desk is available during store hours.</p>
            <div className="mt-4 grid gap-2">
              <Button asChild size="lg" variant="outline">
                <a href={site.phoneHref}>
                  <Phone /> {site.phone}
                </a>
              </Button>
              <Button asChild size="lg" variant="whatsapp">
                <a href={whatsappLink("Hi, I'd like dealer pricing for my shop.")} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-4" /> WhatsApp wholesale desk
                </a>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
