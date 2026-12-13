import { AlertTriangle, type LucideIcon, PackageSearch } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Friendly "nothing here" panel with optional actions. */
export function EmptyState({
  icon: Icon = PackageSearch,
  title,
  description,
  children,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-card border border-dashed border-border-strong bg-surface px-6 py-16 text-center",
        className,
      )}
    >
      <span className="grid size-16 place-items-center rounded-full bg-surface-subtle text-ink-muted">
        <Icon className="size-7" aria-hidden="true" strokeWidth={1.75} />
      </span>
      <h2 className="mt-4 text-h3 font-bold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-small text-ink-muted">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** Error panel used by error boundaries and failed requests. */
export function ErrorState({
  title = "Something went wrong",
  description = "Please check your connection and try again.",
  children,
  className,
}: {
  title?: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center rounded-card border bg-surface px-6 py-16 text-center", className)}
    >
      <span className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary">
        <AlertTriangle className="size-7" aria-hidden="true" strokeWidth={1.75} />
      </span>
      <h2 className="mt-4 text-h3 font-bold">{title}</h2>
      <p className="mt-1 max-w-sm text-small text-ink-muted">{description}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border bg-surface">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-3 p-3 sm:p-4">
        <Skeleton className="h-3 w-1/3 rounded-full" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-11" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3", className)} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="container-page py-8">
      <Skeleton className="mb-2 h-4 w-40 rounded-full" />
      <Skeleton className="mb-8 h-9 w-64" />
      <div className="grid gap-8 lg:grid-cols-[264px_1fr]">
        <Skeleton className="hidden h-[560px] rounded-card lg:block" />
        <div>
          <Skeleton className="mb-4 h-14 rounded-card" />
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  );
}
