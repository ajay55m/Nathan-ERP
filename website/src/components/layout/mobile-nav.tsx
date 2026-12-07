"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Info, Menu, Phone, Store, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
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
  { href: "/dealer", label: "Dealer / Bulk Orders", icon: Store },
  { href: "/about", label: "About Us", icon: Info },
  { href: "/contact", label: "Contact & Store", icon: Phone },
  { href: "/login", label: "Login / Register", icon: User },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[86%] max-w-sm gap-0 overflow-y-auto p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Browse categories and pages</SheetDescription>
          <div onClick={close}>
            <Logo />
          </div>
        </SheetHeader>

        <div className="p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Shop by category
          </p>
          <ul className="space-y-0.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  onClick={close}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  <span
                    className="grid size-9 place-items-center rounded-lg"
                    style={{ backgroundColor: c.tint }}
                  >
                    <Image src={c.image} alt="" width={28} height={28} unoptimized />
                  </span>
                  <span className="flex-1">{c.name}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="my-4 h-px bg-border" />

          <ul className="space-y-0.5">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={close}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  <Icon className="size-4.5 text-primary" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button asChild variant="outline" size="lg">
              <a href={site.phoneHref}>
                <Phone /> Call
              </a>
            </Button>
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappLink("Hi Nathan Agencies, I have an enquiry.")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
