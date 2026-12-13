import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark: red monogram tile + name. `inverted` for dark backgrounds. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("group flex min-h-11 items-center gap-2.5", className)}
      aria-label="Nathan Agencies – home"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition-transform duration-200 group-hover:-rotate-3">
        <span className="font-heading text-xl font-extrabold leading-none">N</span>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-heading text-[17px] font-extrabold tracking-tight",
            inverted ? "text-surface" : "text-ink",
          )}
        >
          Nathan Agencies
        </span>
        <span
          className={cn(
            "text-[11px] font-medium uppercase tracking-[0.12em]",
            inverted ? "text-border-strong" : "text-ink-subtle",
          )}
        >
          Electricals &amp; Appliances
        </span>
      </span>
    </Link>
  );
}
