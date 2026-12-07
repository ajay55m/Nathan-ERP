import Link from "next/link";
import { Phone, Store, Truck, User } from "lucide-react";
import { CartLink } from "@/components/layout/cart-link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SearchBar } from "@/components/layout/search-bar";
import { Logo } from "@/components/shared/logo";
import { categories } from "@/lib/data";
import { site } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/90 backdrop-blur-lg supports-[backdrop-filter]:bg-white/80">
      {/* Top strip */}
      <div className="bg-brand-navy text-xs text-blue-100">
        <div className="container-page flex h-9 items-center justify-between gap-4">
          <p className="flex items-center gap-1.5 truncate">
            <Truck className="size-3.5 shrink-0 text-brand-orange" />
            <span className="truncate">
              Free delivery within {site.freeDeliveryRadiusKm} km of Thuckalay · Genuine products with GST bill
            </span>
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <a href={site.phoneHref} className="flex items-center gap-1.5 hover:text-white">
              <Phone className="size-3.5" /> {site.phone}
            </a>
            <Link href="/dealer" className="flex items-center gap-1.5 font-semibold text-brand-orange hover:text-orange-300">
              <Store className="size-3.5" /> Dealer enquiry
            </Link>
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="container-page flex h-16 items-center gap-2 sm:gap-4 lg:h-[72px]">
        <MobileNav />
        <Logo className="mr-auto md:mr-0" />
        <SearchBar className="mx-auto hidden max-w-xl md:block" />
        <nav className="flex items-center gap-1" aria-label="Account and cart">
          <Link
            href="/login"
            className="hidden items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-primary sm:flex"
          >
            <User className="size-5.5" />
            <span className="hidden lg:inline">Login</span>
          </Link>
          <CartLink />
        </nav>
      </div>

      {/* Mobile search */}
      <div className="container-page pb-3 md:hidden">
        <SearchBar />
      </div>

      {/* Category nav (desktop) */}
      <nav className="hidden border-t lg:block" aria-label="Categories">
        <div className="container-page flex h-11 items-center gap-1 text-sm">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="relative rounded-md px-2.5 py-1.5 font-medium text-slate-700 transition-colors after:absolute after:inset-x-2.5 after:-bottom-[7px] after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:text-primary hover:after:scale-x-100"
            >
              {c.shortName}
            </Link>
          ))}
          <span className="mx-2 h-5 w-px bg-border" />
          <Link href="/about" className="rounded-md px-2.5 py-1.5 font-medium text-slate-700 hover:text-primary">
            About
          </Link>
          <Link href="/contact" className="rounded-md px-2.5 py-1.5 font-medium text-slate-700 hover:text-primary">
            Contact
          </Link>
          <Link
            href="/dealer"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 font-semibold text-brand-orange-dark ring-1 ring-orange-200 transition-colors hover:bg-orange-100"
          >
            <Store className="size-4" /> Bulk / Dealer Orders
          </Link>
        </div>
      </nav>
    </header>
  );
}
