"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types";

const themes: Record<Banner["theme"], { bg: string; blob: string; eyebrow: string }> = {
  blue: {
    bg: "from-[#0f3c96] via-[#1a52c4] to-[#2f6be0]",
    blob: "bg-sky-300/25",
    eyebrow: "bg-white/15 text-white",
  },
  navy: {
    bg: "from-[#0b1d4a] via-[#132d6b] to-[#1d3f8f]",
    blob: "bg-brand-orange/25",
    eyebrow: "bg-brand-orange text-white",
  },
  orange: {
    bg: "from-[#c2410c] via-[#ea580c] to-[#f59e0b]",
    blob: "bg-yellow-200/30",
    eyebrow: "bg-white/20 text-white",
  },
};

const AUTOPLAY_MS = 5500;

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = banners.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, count]);

  return (
    <section
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl"
      aria-roledescription="carousel"
      aria-label="Current offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
        setPaused(false);
      }}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {banners.map((b, i) => {
          const t = themes[b.theme];
          return (
            <div
              key={b.id}
              className={cn("relative w-full shrink-0 bg-gradient-to-br text-white", t.bg)}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
            >
              {/* Mobile: photo as a soft background behind the text */}
              <Image
                src={b.image}
                alt=""
                fill
                sizes="100vw"
                priority={i === 0}
                className="object-cover opacity-20 mix-blend-luminosity md:hidden"
              />
              <div className={cn("pointer-events-none absolute -right-16 -top-16 size-80 rounded-full blur-2xl", t.blob)} />
              <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/5" />
              <div className="relative grid min-h-[360px] items-center gap-4 px-6 py-8 sm:min-h-[400px] sm:px-10 md:grid-cols-2 lg:min-h-[420px] lg:px-14">
                <div className={cn("max-w-lg", i === index && "animate-fade-up")}>
                  <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider", t.eyebrow)}>
                    {b.eyebrow}
                  </span>
                  <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                    {b.title}
                  </h2>
                  <p className="mt-3 text-sm text-white/85 sm:text-base">{b.subtitle}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button asChild size="xl" variant={b.theme === "orange" ? "default" : "accent"} tabIndex={i === index ? 0 : -1}>
                      <Link href={b.href}>
                        {b.cta} <ArrowRight />
                      </Link>
                    </Button>
                    <span className="hidden items-center gap-4 text-xs text-white/80 sm:flex">
                      <span className="flex items-center gap-1"><ShieldCheck className="size-4" /> Genuine</span>
                      <span className="flex items-center gap-1"><Truck className="size-4" /> Free delivery</span>
                    </span>
                  </div>
                </div>
                <div className="relative hidden justify-center md:flex">
                  <div className="absolute -inset-3 rotate-3 rounded-[2rem] bg-white/10" />
                  <div
                    className={cn(
                      "relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-3xl shadow-2xl shadow-black/30 ring-4 ring-white/20",
                      i === index && "animate-in zoom-in-95 fade-in-0 duration-700",
                    )}
                  >
                    <Image
                      src={b.image}
                      alt=""
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1024px) 448px, 45vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <button
        type="button"
        onClick={() => go(index - 1)}
        className="absolute left-3 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:grid"
        aria-label="Previous slide"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => go(index + 1)}
        className="absolute right-3 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:grid"
        aria-label="Next slide"
      >
        <ChevronRight className="size-5" />
      </button>
      <div className="absolute bottom-4 left-6 flex gap-2 sm:left-10 lg:left-14">
        {banners.map((b, i) => (
          <button
            key={b.id}
            type="button"
            onClick={() => go(i)}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              i === index ? "w-8 bg-white" : "w-2 bg-white/45 hover:bg-white/70",
            )}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
          />
        ))}
      </div>
    </section>
  );
}
