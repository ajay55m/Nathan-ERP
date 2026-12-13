import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/icons";
import { Logo } from "@/components/shared/logo";
import { categories } from "@/lib/data";
import { fullAddress, site, whatsappLink } from "@/lib/site";

const help = [
  { href: "/contact", label: "Contact & store location" },
  { href: "/dealer", label: "Dealer / bulk enquiry" },
  { href: "/login", label: "My account & orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/compare", label: "Compare models" },
];

/* Sections of the /policies page. */
const policies = [
  { href: "/policies#delivery", label: "Delivery & installation" },
  { href: "/policies#warranty", label: "Warranty support" },
  { href: "/policies#returns", label: "Returns & replacement" },
  { href: "/policies#emi", label: "EMI & payment options" },
];

const social = [
  { href: site.social.facebook, label: "Facebook", icon: FacebookIcon },
  { href: site.social.instagram, label: "Instagram", icon: InstagramIcon },
  { href: site.social.youtube, label: "YouTube", icon: YouTubeIcon },
  { href: whatsappLink(), label: "WhatsApp", icon: WhatsAppIcon },
];

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-4 font-sans text-caption font-semibold uppercase tracking-[0.14em] text-surface">{title}</h2>
      {children}
    </div>
  );
}

const linkClass = "inline-flex min-h-8 items-center transition-colors hover:text-surface";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-small text-border-strong">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Logo inverted />
          <p className="mt-4 max-w-sm leading-relaxed">
            Authorised dealer of home appliances and electricals in Thuckalay, serving families, electricians and shops
            across Kanyakumari district.
          </p>
          <ul className="mt-5 space-y-3">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
              <span>{fullAddress}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
              <a href={site.phoneHref} className={linkClass}>
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
              <a href={`mailto:${site.email}`} className={linkClass}>
                {site.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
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

        <div className="lg:col-span-3">
          <Column title="Shop">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-1">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className={linkClass}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <div className="lg:col-span-2">
          <Column title="Help">
            <ul className="space-y-1">
              {help.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <div className="lg:col-span-3">
          <Column title="Policies">
            <ul className="space-y-1">
              {policies.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>
          <div className="mt-6 flex gap-2">
            {social.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-full border border-ink-muted text-surface transition-colors hover:border-surface"
              >
                <Icon className="size-4.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-ink-muted/40">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-caption sm:flex-row">
          <p>© 2026 {site.name}, Thuckalay. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>GSTIN {site.gstin}</span>
            <span aria-hidden="true">·</span>
            <span>Cash · UPI · Cards · EMI</span>
            <span aria-hidden="true">·</span>
            <span>
              Photos:{" "}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-surface hover:underline">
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
