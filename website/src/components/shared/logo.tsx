import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Nathan Agencies – Home"
    >
      <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        <span className="font-heading text-xl font-extrabold leading-none">N</span>
        <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand-orange ring-2 ring-white">
          <Zap className="size-3 fill-white text-white" />
        </span>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-heading text-lg font-extrabold tracking-tight",
            inverted ? "text-white" : "text-brand-navy",
          )}
        >
          Nathan Agencies
        </span>
        <span
          className={cn(
            "text-[11px] font-medium uppercase tracking-wider",
            inverted ? "text-blue-200" : "text-muted-foreground",
          )}
        >
          Electricals &amp; Appliances
        </span>
      </span>
    </Link>
  );
}
