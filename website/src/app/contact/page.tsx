import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { MapEmbed } from "@/components/shared/map-embed";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { fullAddress, mapDirectionsUrl, site, whatsappLink } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Visit Nathan Agencies near Head Post Office, Thuckalay. Call ${site.phone} or WhatsApp us.`,
};

export default function ContactPage() {
  const cards = [
    {
      icon: Phone,
      title: "Call us",
      body: site.phone,
      action: { label: "Call now", href: site.phoneHref, external: false },
    },
    {
      icon: WhatsAppIcon,
      title: "WhatsApp",
      body: "Quick replies on product prices & availability",
      action: { label: "Start chat", href: whatsappLink("Hi Nathan Agencies!"), external: true },
    },
    {
      icon: Mail,
      title: "Email",
      body: site.email,
      action: { label: "Send email", href: `mailto:${site.email}`, external: false },
    },
    {
      icon: MapPin,
      title: "Visit store",
      body: `${site.address.line1}, ${site.address.line2}`,
      action: { label: "Get directions", href: mapDirectionsUrl, external: true },
    },
  ];

  return (
    <>
      <PageHeader
        title="Contact us"
        description="We're happy to help with product advice, orders, installation and service."
        crumbs={[{ label: "Contact" }]}
      />

      <div className="container-page space-y-10 py-10 pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: Icon, title, body, action }) => (
            <div key={title} className="group flex flex-col rounded-2xl border bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-lg">
              <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 font-heading font-bold text-brand-navy">{title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{body}</p>
              <a
                href={action.href}
                {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-3 text-sm font-semibold text-primary hover:text-brand-orange"
              >
                {action.label} →
              </a>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border bg-white p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-brand-navy">
                <MapPin className="size-5 text-brand-orange" /> Store address
              </h2>
              <address className="mt-3 not-italic leading-relaxed text-slate-700">
                <span className="font-semibold text-foreground">{site.name}</span>
                <br />
                {site.address.line1},
                <br />
                {site.address.line2},
                <br />
                {site.address.district}, {site.address.state} – {site.address.pincode}
              </address>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild>
                  <a href={mapDirectionsUrl} target="_blank" rel="noopener noreferrer">
                    <Navigation /> Directions
                  </a>
                </Button>
                <Button asChild variant="whatsapp">
                  <a href={whatsappLink(`Hi, please share your store location. (${fullAddress})`)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" /> Share location
                  </a>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-brand-navy">
                <Clock className="size-5 text-brand-orange" /> Store timings
              </h2>
              <table className="mt-3 w-full text-sm">
                <tbody>
                  {site.timings.map((t) => (
                    <tr key={t.days} className="border-b last:border-0">
                      <td className="py-2.5 text-slate-600">{t.days}</td>
                      <td className="py-2.5 text-right font-semibold text-foreground">{t.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted-foreground">Open on most public holidays. Call ahead during festivals.</p>
            </div>
          </div>

          <MapEmbed className="min-h-[360px] lg:col-span-3" />
        </div>

        <div className="rounded-3xl border bg-white p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-brand-navy">Send us a message</h2>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">Fill in the form and our team will call you back.</p>
          <ContactForm />
        </div>
      </div>
    </>
  );
}
