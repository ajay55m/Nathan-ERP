import { BadgeCheck } from "lucide-react";
import { RatingStars } from "@/components/shop/rating";
import type { Review } from "@/types";

const dateFmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" });

export function CustomerReviews({ reviews }: { reviews: Review[] }) {
  return (
    <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {reviews.slice(0, 3).map((r) => (
        <li key={r.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
          <figure className="flex h-full flex-col rounded-card border bg-surface p-6">
            <RatingStars rating={r.rating} size="md" />
            <blockquote className="mt-4 flex-1 text-body text-ink">“{r.text}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
              <span className="grid size-10 place-items-center rounded-full bg-surface-subtle text-small font-semibold text-ink" aria-hidden="true">
                {r.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-small font-semibold text-ink">
                  {r.name}
                  <BadgeCheck className="size-4 text-success" aria-label="Verified buyer" />
                </span>
                <span className="block truncate text-caption text-ink-muted">
                  {r.location} · {r.product} · {dateFmt.format(new Date(r.date))}
                </span>
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
