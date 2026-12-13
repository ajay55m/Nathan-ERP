"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types";

const AUTOPLAY_MS = 6000;

/**
 * Offer carousel: one calm split card per offer (copy left, photo right).
 * Autoplay pauses on hover/focus/touch and is off for reduced-motion users.
 */
export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = banners.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (hovered || stopped || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [hovered, stopped, count]);

  return (
    <section
      className="relative overflow-hidden rounded-3xl border bg-surface"
      aria-roledescription="carousel"
      aria-label="Current offers"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setHovered(true);
      }}
      onTouchEnd={(e) => {
        if (touchX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        }
        touchX.current = null;
        setHovered(false);
      }}
    >
      <div
        className="flex transition-transform duration-500 ease-out-soft motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
        aria-live={stopped ? "polite" : "off"}
      >
        {banners.map((b, i) => (
          <div
            key={b.id}
            className="grid w-full shrink-0 md:grid-cols-[1fr_1.1fr]"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${b.title}`}
            aria-hidden={i !== index}
            inert={i !== index}
          >
            <div className="relative order-1 aspect-[16/10] md:order-2 md:aspect-auto md:min-h-[440px]">
              <Image
                src={b.image}
                alt=""
                fill
                preload={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="order-2 flex flex-col justify-center px-6 pb-16 pt-6 sm:px-10 md:order-1 md:py-14 lg:px-14">
              <Badge variant="offer" className="h-7 px-3 text-caption uppercase tracking-wider">
                {b.eyebrow}
              </Badge>
              <h2 className="mt-4 text-display font-extrabold tracking-tight lg:text-display-lg">{b.title}</h2>
              <p className="mt-3 max-w-md text-body text-ink-muted">{b.subtitle}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button asChild size="lg">
                  <Link href={b.href}>
                    {b.cta} <ArrowRight />
                  </Link>
                </Button>
                {b.note && <span className="text-small font-medium text-ink-muted">{b.note}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1 sm:left-8 md:left-10 md:right-auto lg:left-12">
          <button
            type="button"
            onClick={() => setStopped((s) => !s)}
            className="grid size-11 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
          >
            {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => go(i)}
              className="group grid h-11 w-7 place-items-center"
              aria-label={`Go to offer ${i + 1}`}
              aria-current={i === index}
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-200",
                  i === index ? "w-6 bg-ink" : "w-1.5 bg-border-strong group-hover:bg-ink-subtle",
                )}
              />
            </button>
          ))}
          <div className="ml-auto flex gap-1 md:hidden">
            <button type="button" onClick={() => go(index - 1)} className="grid size-11 place-items-center rounded-full text-ink" aria-label="Previous offer">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} className="grid size-11 place-items-center rounded-full text-ink" aria-label="Next offer">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      )}

      {count > 1 && (
        <div className="absolute bottom-4 right-4 hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="grid size-11 place-items-center rounded-full bg-surface text-ink shadow-fab ring-1 ring-border transition-colors hover:bg-surface-subtle"
            aria-label="Previous offer"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="grid size-11 place-items-center rounded-full bg-surface text-ink shadow-fab ring-1 ring-border transition-colors hover:bg-surface-subtle"
            aria-label="Next offer"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      )}
    </section>
  );
}
