import {
  AirVent,
  CookingPot,
  Fan,
  Lightbulb,
  type LucideIcon,
  Package,
  PlugZap,
  Refrigerator,
  Tv,
  WashingMachine,
} from "lucide-react";
import type { CategorySlug } from "@/types";

const icons: Record<CategorySlug, LucideIcon> = {
  tvs: Tv,
  "air-conditioners": AirVent,
  refrigerators: Refrigerator,
  "washing-machines": WashingMachine,
  fans: Fan,
  "kitchen-appliances": CookingPot,
  lights: Lightbulb,
  "switches-wires": PlugZap,
};

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = icons[slug as CategorySlug] ?? Package;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.75} />;
}
