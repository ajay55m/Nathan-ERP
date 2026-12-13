import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-small", className)}>
      <ol className="flex flex-wrap items-center gap-1 text-ink-muted">
        <li>
          <Link href="/" className="inline-flex min-h-8 items-center hover:text-ink">
            Home
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1">
            <ChevronRight className="size-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-8 items-center hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 font-medium text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Plain, airy title band used at the top of inner pages. */
export function PageHeader({
  title,
  description,
  crumbs,
  children,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  crumbs: Crumb[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-b bg-surface", className)}>
      <div className="container-page py-6 sm:py-10">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-3 text-h1 font-bold tracking-tight sm:text-h1-lg">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-body text-ink-muted">{description}</p>}
        {children}
      </div>
    </section>
  );
}
