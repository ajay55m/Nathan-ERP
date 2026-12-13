"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Product gallery.
 * - Desktop: hover to zoom into the main image; click for full screen.
 * - Mobile: swipe between images; tap for full screen.
 * - Full screen: arrow keys / swipe to navigate, tap to toggle 2× zoom.
 */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [hoverZoom, setHoverZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState<{ x: number; y: number } | null>(null);
  const touchX = useRef<number | null>(null);
  const count = images.length;
  const go = (i: number) => {
    setActive(((i % count) + count) % count);
    setLightboxZoom(null);
  };

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      touchX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
      touchX.current = null;
    },
  };

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse">
      {/* Main image */}
      <div className="relative flex-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          onMouseMove={(e) => {
            // Hover zoom is for mouse users only; touch users get the lightbox.
            if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
            const r = e.currentTarget.getBoundingClientRect();
            setHoverZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setHoverZoom(null)}
          {...swipe}
          className="group relative block aspect-square w-full overflow-hidden rounded-card border bg-surface-subtle md:cursor-zoom-in"
          aria-label={`View ${name} image ${active + 1} of ${count} full screen`}
        >
          {images.map((src, i) => (
            <Image
              key={src + i}
              src={src}
              alt={i === active ? name : ""}
              fill
              preload={i === 0}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 44vw, 100vw"
              className={cn(
                "object-cover transition-[opacity,transform] duration-200 ease-out",
                i === active ? "opacity-100" : "opacity-0",
              )}
              style={
                i === active && hoverZoom
                  ? { transform: "scale(1.9)", transformOrigin: `${hoverZoom.x}% ${hoverZoom.y}%` }
                  : undefined
              }
            />
          ))}
          <span className="absolute bottom-3 right-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-surface/95 px-3 text-caption font-medium text-ink shadow-sm">
            <Expand className="size-3.5" aria-hidden="true" />
            <span className="price">
              {active + 1}/{count}
            </span>
          </span>
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-surface/95 text-ink shadow-sm ring-1 ring-border transition hover:bg-surface md:grid"
              aria-label="Previous image"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-surface/95 text-ink shadow-sm ring-1 ring-border transition hover:bg-surface md:grid"
              aria-label="Next image"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto md:w-20 md:flex-col" role="group" aria-label="Choose image">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              onClick={() => go(i)}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-surface-subtle transition-[border-color,opacity] duration-150 md:size-20",
                i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen lightbox */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setLightboxZoom(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="h-dvh max-h-none w-screen max-w-none gap-0 rounded-none border-0 bg-surface p-0 sm:max-w-none"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            if (e.key === "ArrowLeft") go(active - 1);
          }}
        >
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <DialogDescription className="sr-only">
            Image {active + 1} of {count}. Use the arrow keys to browse and tap the image to zoom.
          </DialogDescription>
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <p className="price text-small font-medium text-ink-muted">
                {active + 1} / {count}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-subtle"
                aria-label="Close full screen"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="relative flex-1 overflow-hidden" {...swipe}>
              <button
                type="button"
                className={cn("relative block size-full", lightboxZoom ? "cursor-zoom-out" : "cursor-zoom-in")}
                onClick={(e) => {
                  if (lightboxZoom) return setLightboxZoom(null);
                  const r = e.currentTarget.getBoundingClientRect();
                  setLightboxZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                }}
                onMouseMove={(e) => {
                  if (!lightboxZoom) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setLightboxZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                }}
                aria-label={lightboxZoom ? "Zoom out" : "Zoom in"}
              >
                <Image
                  src={images[active]}
                  alt={name}
                  fill
                  sizes="100vw"
                  className="object-contain transition-transform duration-200 ease-out"
                  style={
                    lightboxZoom
                      ? { transform: "scale(2)", transformOrigin: `${lightboxZoom.x}% ${lightboxZoom.y}%` }
                      : undefined
                  }
                />
              </button>
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(active - 1)}
                    className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink shadow-fab ring-1 ring-border"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(active + 1)}
                    className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink shadow-fab ring-1 ring-border"
                    aria-label="Next image"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>
            {count > 1 && (
              <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto border-t p-3">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    aria-label={`Show image ${i + 1}`}
                    aria-current={i === active}
                    onClick={() => go(i)}
                    className={cn(
                      "relative size-14 shrink-0 overflow-hidden rounded-lg border-2",
                      i === active ? "border-ink" : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image src={src} alt="" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
