import Link from "next/link";
import type { Brand } from "@/types";

/* Styled text wordmarks — swap for official logo files once you have dealer artwork. */
const styles: Record<string, string> = {
  lg: "text-[#a50034] font-black tracking-tight",
  samsung: "text-[#1428a0] font-extrabold tracking-[0.2em] uppercase",
  whirlpool: "text-[#e3a400] font-bold italic",
  havells: "text-[#e2001a] font-extrabold uppercase",
  "v-guard": "text-[#0057a8] font-extrabold uppercase",
  crompton: "text-[#1d4f91] font-bold",
  bajaj: "text-[#005baa] font-black uppercase tracking-wide",
  philips: "text-[#0b5ed7] font-extrabold uppercase tracking-[0.15em]",
};

export function BrandStrip({ brands }: { brands: Brand[] }) {
  const loop = [...brands, ...brands];
  return (
    <div className="relative overflow-hidden rounded-2xl border bg-white py-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
        {loop.map((b, i) => (
          <Link
            key={`${b.slug}-${i}`}
            href={`/products?q=${encodeURIComponent(b.name)}`}
            aria-hidden={i >= brands.length}
            tabIndex={i >= brands.length ? -1 : undefined}
            className="group flex h-20 w-44 shrink-0 flex-col items-center justify-center rounded-xl border border-transparent px-4 grayscale transition-all duration-300 hover:border-border hover:bg-slate-50 hover:grayscale-0"
          >
            <span className={`font-heading text-2xl ${styles[b.slug] ?? "font-bold text-slate-700"}`}>
              {b.name}
            </span>
            <span className="mt-1 text-[11px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {b.tagline}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
