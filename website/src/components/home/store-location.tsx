import { Clock, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { MapEmbed } from "@/components/shared/map-embed";
import { Button } from "@/components/ui/button";
import { fullAddress, site, whatsappLink } from "@/lib/site";

export function StoreLocation() {
  return (
    <div className="grid overflow-hidden rounded-3xl border bg-surface lg:grid-cols-5">
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-2">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-ink-muted">Visit our showroom</p>
        <h2 className="mt-2 text-h2 font-bold sm:text-h2-lg">See it working before you buy</h2>
        <p className="mt-2 text-body text-ink-muted">
          Live demos and honest advice at our Thuckalay store, near the Head Post Office.
        </p>

        <ul className="mt-6 space-y-4 text-small">
          {[
            { icon: MapPin, content: <span className="text-ink">{fullAddress}</span> },
            {
              icon: Clock,
              content: (
                <span className="text-ink">
                  {site.timings.map((t) => (
                    <span key={t.days} className="block">
                      <span className="font-medium">{t.days}:</span> {t.hours}
                    </span>
                  ))}
                </span>
              ),
            },
            {
              icon: Phone,
              content: (
                <a href={site.phoneHref} className="price font-medium text-ink hover:text-primary">
                  {site.phone}
                </a>
              ),
            },
          ].map(({ icon: Icon, content }, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-subtle text-ink">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="pt-2.5">{content}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="whatsapp">
            <a href={whatsappLink("Hi, I'd like to visit your store. Is it open today?")} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4" /> Chat on WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={site.phoneHref}>
              <Phone /> Call the store
            </a>
          </Button>
        </div>
      </div>
      <MapEmbed className="min-h-[300px] rounded-none border-0 lg:col-span-3 lg:min-h-[480px]" />
    </div>
  );
}
