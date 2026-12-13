"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  /** Preload above-the-fold images only (first row of a grid, PDP hero). */
  preload?: boolean;
  aspect?: "square" | "4/3";
}

/**
 * Product photo with a graceful fallback: on slow or failed connections the
 * tile shows a quiet placeholder instead of a broken image.
 */
export function ProductImage({
  src,
  alt,
  className,
  imageClassName,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  preload,
  aspect = "square",
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-surface-subtle",
        aspect === "square" ? "aspect-square" : "aspect-[4/3]",
        className,
      )}
    >
      {failed ? (
        <div className="absolute inset-0 grid place-items-center text-ink-subtle">
          <ImageOff className="size-8" aria-hidden="true" />
          <span className="sr-only">{alt} – image unavailable</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          unoptimized={src.endsWith(".svg")}
          onError={() => setFailed(true)}
          className={cn("object-cover", imageClassName)}
        />
      )}
    </div>
  );
}
