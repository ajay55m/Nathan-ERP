"use client";

import { useState } from "react";
import { Map, Navigation } from "lucide-react";
import { fullAddress, mapDirectionsUrl, mapEmbedUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Google Maps embed behind a lightweight facade. The real iframe (roughly
 * 0.5–1 MB of scripts) only loads when the visitor asks for it, which keeps
 * pages fast on mobile data. Set `mapQuery` in lib/site.ts to the exact pin.
 */
export function MapEmbed({ className }: { className?: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden rounded-card border bg-surface-subtle", className)}>
      {loaded ? (
        <iframe
          title="Nathan Agencies on Google Maps"
          src={mapEmbedUrl}
          className="absolute inset-0 size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-surface text-ink shadow-sm">
            <Map className="size-6" aria-hidden="true" />
          </span>
          <p className="max-w-xs text-small text-ink-muted">{fullAddress}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="inline-flex h-11 items-center gap-2 rounded-control border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle"
            >
              <Map className="size-4" aria-hidden="true" /> Show map
            </button>
            <a
              href={mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-control bg-ink px-4 text-sm font-semibold text-surface transition-colors hover:bg-ink/90"
            >
              <Navigation className="size-4" aria-hidden="true" /> Open in Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
