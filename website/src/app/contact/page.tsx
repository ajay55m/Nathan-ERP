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
            <div key={title} className="flex flex-col rounded-card border bg-surface p-5 transition-shadow duration-200 hover:shadow-card-hover">
              <span className="grid size-11 place-items-center rounded-control bg-surface-subtle text-ink">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 font-heading font-bold text-ink">{title}</h2>
              <p className="mt-1 flex-1 text-small text-ink-muted">{body}</p>
              <a
                href={action.href}
                {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-2 inline-flex h-11 items-center text-small font-semibold text-primary hover:underline"
              >
                {action.label} →
              </a>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border bg-surface p-6">
              <h2 className="flex items-center gap-2 text-h3 font-bold text-ink">
                <MapPin className="size-5 text-ink-muted" /> Store address
              </h2>
              <address className="mt-3 not-italic leading-relaxed text-ink">
                <span className="font-semibold text-ink">{site.name}</span>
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

            <div className="rounded-2xl border bg-surface p-6">
              <h2 className="flex items-center gap-2 text-h3 font-bold text-ink">
                <Clock className="size-5 text-ink-muted" /> Store timings
              </h2>
              <table className="mt-3 w-full text-small">
                <tbody>
                  {site.timings.map((t) => (
                    <tr key={t.days} className="border-b last:border-0">
                      <td className="py-2.5 text-ink-muted">{t.days}</td>
                      <td className="py-2.5 text-right font-semibold text-ink">{t.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-caption text-ink-muted">Open on most public holidays. Call ahead during festivals.</p>
            </div>
          </div>

          <MapEmbed className="min-h-[360px] lg:col-span-3" />
        </div>

        <div className="rounded-card border bg-surface p-6 sm:p-8">
          <h2 className="text-h2 font-bold text-ink">Send us a message</h2>
          <p className="mb-6 mt-1 text-small text-ink-muted">Fill in the form and our team will call you back.</p>
          <ContactForm />
        </div>
      </div>
    </>
  );
}
