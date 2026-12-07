import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/icons";
import { Logo } from "@/components/shared/logo";
import { categories } from "@/lib/data";
import { fullAddress, site, whatsappLink } from "@/lib/site";

const company = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact & Store Location" },
  { href: "/dealer", label: "Dealer / Bulk Enquiry" },
  { href: "/products", label: "All Products" },
  { href: "/login", label: "My Account" },
];

const social = [
  { href: site.social.facebook, label: "Facebook", icon: FacebookIcon },
  { href: site.social.instagram, label: "Instagram", icon: InstagramIcon },
  { href: site.social.youtube, label: "YouTube", icon: YouTubeIcon },
  { href: whatsappLink(), label: "WhatsApp", icon: WhatsAppIcon },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-brand-navy text-blue-100/80">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Your trusted local dealer of electricals and home appliances in Thuckalay, serving homes, electricians and shops across Kanyakumari district.
          </p>
          <div className="mt-5 flex gap-2">
            {social.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-all hover:-translate-y-0.5 hover:bg-brand-orange"
              >
                <Icon className="size-4.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Categories</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="transition-colors hover:text-brand-orange">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2.5 text-sm">
            {company.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-brand-orange">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Visit / Call us</h3>
          <ul className="space-y-3.5 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4.5 shrink-0 text-brand-orange" />
              <span>{fullAddress}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="size-4.5 shrink-0 text-brand-orange" />
              <a href={site.phoneHref} className="hover:text-white">{site.phone}</a>
            </li>
            <li className="flex gap-3">
              <Mail className="size-4.5 shrink-0 text-brand-orange" />
              <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4.5 shrink-0 text-brand-orange" />
              <span>
                {site.timings.map((t) => (
                  <span key={t.days} className="block">
                    {t.days}: {t.hours}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>© 2026 {site.name}, Thuckalay. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>GSTIN: {site.gstin}</span>
            <span className="hidden sm:inline">·</span>
            <span>COD · UPI · Cards · No Cost EMI</span>
            <span className="hidden sm:inline">·</span>
            <span>
              Photos:{" "}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-white hover:underline">
                Unsplash
              </a>{" "}
              (illustrative)
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
