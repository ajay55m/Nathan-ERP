import { BadgeCheck, CreditCard, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { formatINR, EMI_MIN_PRICE } from "@/lib/format";
import { site } from "@/lib/site";

const reasons = [
  {
    icon: BadgeCheck,
    title: "Genuine products",
    text: "Authorised stock from the brands, always with a GST invoice.",
  },
  {
    icon: Wrench,
    title: "Installation included",
    text: "ACs, TVs and washing machines set up and demonstrated at home.",
  },
  {
    icon: ShieldCheck,
    title: "Full brand warranty",
    text: "We register your warranty and follow up on service claims for you.",
  },
  {
    icon: CreditCard,
    title: "Easy EMI",
    text: `Monthly instalments on purchases above ${formatINR(EMI_MIN_PRICE)}.`,
  },
  {
    icon: MapPin,
    title: "Local service",
    text: `A real store in Thuckalay, free delivery within ${site.freeDeliveryRadiusKm} km.`,
  },
];

export function WhyChooseUs() {
  return (
    <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-card border bg-border sm:grid-cols-2 lg:grid-cols-5">
      {reasons.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-4 bg-surface p-6 lg:flex-col lg:gap-0">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            <Icon className="size-6" aria-hidden="true" strokeWidth={1.75} />
          </span>
          <div className="lg:mt-5">
            <h3 className="text-h3 font-semibold">{title}</h3>
            <p className="mt-1 text-small text-ink-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
