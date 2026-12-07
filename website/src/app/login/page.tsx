import type { Metadata } from "next";
import { BadgePercent, PackageSearch, Store, Truck } from "lucide-react";
import { AuthCard } from "./auth-card";

export const metadata: Metadata = { title: "Login / Register" };

const perks = [
  { icon: PackageSearch, text: "Track orders & installation status" },
  { icon: Truck, text: "Save addresses for faster checkout" },
  { icon: BadgePercent, text: "Members-only festive offers" },
  { icon: Store, text: "Dealer accounts get wholesale pricing" },
];

export default function LoginPage() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-orange-50/50">
      <div className="pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-primary/5" />
      <div className="container-page relative grid items-center gap-10 py-10 pb-16 lg:grid-cols-2 lg:py-16">
        <div className="hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">My account</p>
          <h2 className="mt-2 font-heading text-4xl font-extrabold leading-tight text-brand-navy">
            Shop smarter with your Nathan Agencies account
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-slate-700">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-border">
                  <Icon className="size-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto w-full max-w-md">
          <AuthCard />
        </div>
      </div>
    </div>
  );
}
