"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const go = (i: number) => setActive((i + images.length) % images.length);

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {/* Thumbnails */}
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto md:flex-col" role="tablist" aria-label="Product images">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Image ${i + 1}`}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            className={cn(
              "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-50 transition-all sm:size-20",
              i === active ? "border-primary shadow-md" : "border-transparent opacity-70 hover:opacity-100",
            )}
          >
            <Image src={src} alt="" fill sizes="80px" unoptimized={src.endsWith(".svg")} className="object-cover" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div
        className="group relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-2xl border bg-slate-50"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === active ? name : ""}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 45vw, 100vw"
            unoptimized={src.endsWith(".svg")}
            className={cn(
              "object-cover transition-[opacity,transform] duration-300",
              i === active ? "opacity-100" : "opacity-0",
            )}
            style={
              i === active && zoom
                ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                : undefined
            }
          />
        ))}
        <button
          type="button"
          onClick={() => go(active - 1)}
          className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md transition-opacity md:opacity-0 md:group-hover:opacity-100"
          aria-label="Previous image"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(active + 1)}
          className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md transition-opacity md:opacity-0 md:group-hover:opacity-100"
          aria-label="Next image"
        >
          <ChevronRight className="size-5" />
        </button>
        <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-medium text-white">
          {active + 1} / {images.length}
        </span>
      </div>
    </div>
  );
}
