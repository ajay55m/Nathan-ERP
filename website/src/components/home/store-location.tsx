import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { MapEmbed } from "@/components/shared/map-embed";
import { Button } from "@/components/ui/button";
import { fullAddress, mapDirectionsUrl, site, whatsappLink } from "@/lib/site";

export function StoreLocation() {
  return (
    <div className="grid overflow-hidden rounded-3xl border bg-white lg:grid-cols-5">
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">Visit our showroom</p>
        <h2 className="mt-2 font-heading text-2xl font-bold text-brand-navy sm:text-3xl">
          See it, touch it, take it home
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Get live demos and expert advice at our Thuckalay store, right near the Head Post Office.
        </p>

        <ul className="mt-6 space-y-4 text-sm">
          <li className="flex gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              <MapPin className="size-4.5" />
            </span>
            <span className="pt-1.5 text-slate-700">{fullAddress}</span>
          </li>
          <li className="flex gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              <Clock className="size-4.5" />
            </span>
            <span className="pt-1.5 text-slate-700">
              {site.timings.map((t) => (
                <span key={t.days} className="block">
                  <span className="font-medium text-foreground">{t.days}:</span> {t.hours}
                </span>
              ))}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              <Phone className="size-4.5" />
            </span>
            <a href={site.phoneHref} className="pt-1.5 font-medium text-foreground hover:text-primary">
              {site.phone}
            </a>
          </li>
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={mapDirectionsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation /> Get directions
            </a>
          </Button>
          <Button asChild size="lg" variant="whatsapp">
            <a href={whatsappLink("Hi, I'd like to visit your store. Is it open today?")} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          </Button>
        </div>
      </div>
      <MapEmbed className="min-h-[300px] rounded-none border-0 lg:col-span-3 lg:min-h-[460px]" />
    </div>
  );
}
