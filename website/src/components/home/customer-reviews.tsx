import { BadgeCheck, Quote } from "lucide-react";
import { RatingStars } from "@/components/product/rating-stars";
import type { Review } from "@/types";

const dateFmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" });

export function CustomerReviews({ reviews }: { reviews: Review[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {reviews.slice(0, 6).map((r, i) => (
        <figure
          key={r.id}
          className={`relative flex w-[85%] shrink-0 snap-start flex-col rounded-2xl border bg-white p-6 transition-shadow hover:shadow-lg sm:w-auto ${
            i > 2 ? "lg:hidden" : ""
          }`}
        >
          <Quote className="absolute right-5 top-5 size-8 text-primary/10" />
          <RatingStars rating={r.rating} size="md" />
          <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">
            “{r.text}”
          </blockquote>
          <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
            <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-primary to-blue-500 text-sm font-bold text-white">
              {r.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                {r.name}
                <BadgeCheck className="size-4 text-emerald-600" aria-label="Verified buyer" />
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {r.location} · {r.product} · {dateFmt.format(new Date(r.date))}
              </span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
