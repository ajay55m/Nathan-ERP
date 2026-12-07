import { mapEmbedUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Google Maps embed (no API key needed). Replace `mapQuery` in lib/site.ts
 * with the exact store pin or paste the "Embed a map" URL from Google Maps.
 */
export function MapEmbed({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-slate-100", className)}>
      <iframe
        title="Nathan Agencies on Google Maps"
        src={mapEmbedUrl}
        className="absolute inset-0 size-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
