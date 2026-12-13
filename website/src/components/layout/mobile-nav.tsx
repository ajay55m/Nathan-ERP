"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Heart, Info, Menu, Phone, Store, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { CategoryIcon } from "@/components/shop/category-icon";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { categories } from "@/lib/data";
import { site, whatsappLink } from "@/lib/site";

const links = [
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/login", label: "Login / Register", icon: User },
  { href: "/dealer", label: "Dealer & bulk orders", icon: Store },
  { href: "/about", label: "About us", icon: Info },
  { href: "/contact", label: "Visit our store", icon: Phone },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open menu">
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[86%] max-w-sm gap-0 overflow-y-auto p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Browse categories and store pages</SheetDescription>
          <div onClick={close}>
            <Logo />
          </div>
        </SheetHeader>

        <nav className="p-4" aria-label="Mobile">
          <p className="mb-2 px-2 text-caption font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Shop by category
          </p>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  onClick={close}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-body font-medium text-ink transition-colors hover:bg-surface-subtle"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-surface-subtle text-ink">
                    <CategoryIcon slug={c.slug} className="size-5" />
                  </span>
                  <span className="flex-1">{c.name}</span>
                  <ChevronRight className="size-4 text-ink-subtle" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="my-4 h-px bg-border" />

          <ul>
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={close}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-body font-medium text-ink transition-colors hover:bg-surface-subtle"
                >
                  <Icon className="size-5 text-ink-muted" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button asChild variant="outline">
              <a href={site.phoneHref}>
                <Phone /> Call
              </a>
            </Button>
            <Button asChild variant="whatsapp">
              <a href={whatsappLink("Hi Nathan Agencies, I have an enquiry.")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </a>
            </Button>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
