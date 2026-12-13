import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
  /** Heading level – keep the document outline correct. */
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  align = "left",
  className,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 sm:mb-8",
        align === "center" ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-2 text-caption font-semibold uppercase tracking-[0.14em] text-ink-muted">{eyebrow}</p>
        )}
        <Tag className="text-h2 font-bold tracking-tight sm:text-h2-lg">{title}</Tag>
        {description && <p className="mt-2 text-body text-ink-muted">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex h-11 shrink-0 items-center gap-1.5 text-small font-semibold text-ink transition-colors hover:text-primary"
        >
          {linkLabel}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
