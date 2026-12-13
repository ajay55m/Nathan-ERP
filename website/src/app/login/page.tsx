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
    <div className="bg-background">
      <div className="container-page grid items-center gap-10 py-10 pb-16 lg:grid-cols-2 lg:py-16">
        <div className="hidden lg:block">
          <p className="text-caption font-bold uppercase tracking-[0.18em] text-ink-muted">My account</p>
          <h2 className="mt-2 text-h1-lg font-extrabold leading-tight text-ink">
            Shop smarter with your Nathan Agencies account
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-ink">
                <span className="grid size-10 place-items-center rounded-control bg-surface text-ink ring-1 ring-border">
                  <Icon className="size-5" aria-hidden="true" />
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
