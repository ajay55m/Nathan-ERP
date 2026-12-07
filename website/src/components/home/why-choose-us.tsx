import { BadgeCheck, ShieldCheck, Truck, Wrench } from "lucide-react";

const features = [
  {
    icon: BadgeCheck,
    title: "100% Genuine Products",
    text: "Authorised stock sourced directly from brands and distributors, with a proper GST invoice.",
  },
  {
    icon: ShieldCheck,
    title: "Full Brand Warranty",
    text: "Every product carries the official manufacturer warranty. We help you register and claim it.",
  },
  {
    icon: Truck,
    title: "Free Local Delivery",
    text: "Free home delivery within 15 km of Thuckalay on orders above ₹999 – usually the same or next day.",
  },
  {
    icon: Wrench,
    title: "Installation Support",
    text: "Expert installation and demo for ACs, TVs, washing machines and fans through brand-trained technicians.",
  },
];

export function WhyChooseUs() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {features.map(({ icon: Icon, title, text }, i) => (
        <div
          key={title}
          className="group relative overflow-hidden rounded-2xl border bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5"
        >
          <span className="absolute -right-6 -top-6 size-24 rounded-full bg-primary/5 transition-transform duration-500 group-hover:scale-150" />
          <span
            className={`relative grid size-12 place-items-center rounded-xl ${
              i % 2 === 0 ? "bg-primary text-white" : "bg-brand-orange text-white"
            } shadow-sm transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon className="size-6" />
          </span>
          <h3 className="relative mt-4 font-heading text-lg font-bold text-brand-navy">{title}</h3>
          <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
        </div>
      ))}
    </div>
  );
}
