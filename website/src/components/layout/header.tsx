import Link from "next/link";
import { Phone, User } from "lucide-react";
import { CartLink, WishlistLink } from "@/components/layout/cart-link";
import { MegaMenu, type MegaMenuCategory } from "@/components/layout/mega-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SearchBar } from "@/components/layout/search-bar";
import { Logo } from "@/components/shared/logo";
import { categories, getBestSellers, getBrandsForCategory, getProductsByCategory } from "@/lib/data";
import { site } from "@/lib/site";

function megaMenuItems(): MegaMenuCategory[] {
  return categories.map((c) => {
    const list = getProductsByCategory(c.slug);
    const sizes = [...new Map(list.map((p) => [p.capacity, p.capacityValue])).entries()]
      .sort((a, b) => a[1] - b[1])
      .map(([label]) => label)
      .slice(0, 6);
    const picks = getBestSellers(100)
      .filter((p) => p.category === c.slug)
      .slice(0, 2)
      .map((p) => ({ slug: p.slug, name: p.name, brand: p.brand, price: p.price, image: p.images[0] }));
    return {
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      description: c.description,
      count: list.length,
      brands: getBrandsForCategory(c.slug).map((b) => b.name),
      sizes,
      sizeLabel: c.sizeLabel,
      picks,
    };
  });
}

export function Header() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-lg bg-ink px-4 py-3 text-surface focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Announcement strip (scrolls away) */}
      <div className="bg-ink text-caption text-border-strong">
        <div className="container-page flex h-9 items-center justify-between gap-4">
          <p className="truncate">
            Free delivery &amp; installation within {site.freeDeliveryRadiusKm} km of Thuckalay · Genuine products with GST bill
          </p>
          <div className="hidden shrink-0 items-center gap-6 sm:flex">
            <a href={site.phoneHref} className="inline-flex items-center gap-1.5 hover:text-surface">
              <Phone className="size-3.5" aria-hidden="true" /> {site.phone}
            </a>
            <Link href="/dealer" className="font-semibold text-surface hover:underline">
              Dealer enquiry
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 w-full border-b bg-surface">
        <div className="container-page flex h-16 items-center gap-2 sm:gap-4 lg:h-[72px]">
          <MobileNav />
          <Logo className="mr-auto md:mr-0" />
          <SearchBar className="mx-auto hidden max-w-xl md:block" />
          <nav className="flex items-center" aria-label="Account">
            <WishlistLink />
            <Link
              href="/login"
              className="hidden size-11 items-center justify-center gap-2 rounded-control text-small font-medium text-ink transition-colors hover:bg-surface-subtle sm:flex lg:w-auto lg:px-3"
              aria-label="Login or register"
            >
              <User className="size-5.5" aria-hidden="true" />
              <span className="hidden lg:inline">Login</span>
            </Link>
            <CartLink />
          </nav>
        </div>

        {/* Mobile search */}
        <div className="container-page pb-3 md:hidden">
          <SearchBar />
        </div>

        {/* Desktop categories + mega-menu */}
        <div className="hidden border-t lg:block">
          <div className="container-page relative flex items-center">
            <MegaMenu items={megaMenuItems()} />
            <nav className="flex shrink-0 items-center gap-1 text-small font-medium" aria-label="Store">
              <Link href="/about" className="inline-flex h-12 items-center px-3 text-ink-muted hover:text-ink">
                About
              </Link>
              <Link href="/contact" className="inline-flex h-12 items-center px-3 text-ink-muted hover:text-ink">
                Visit store
              </Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
