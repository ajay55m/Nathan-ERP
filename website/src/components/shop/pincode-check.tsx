"use client";

import { useId, useState } from "react";
import { CircleCheck, CircleAlert, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { checkPincode } from "@/lib/delivery";
import { cn } from "@/lib/utils";
import { usePincodeStore } from "@/store/pincode-store";

/** Pincode serviceability check. The last valid pincode is remembered. */
export function PincodeCheck({ className, compact = false }: { className?: string; compact?: boolean }) {
  const id = useId();
  const mounted = useMounted();
  const saved = usePincodeStore((s) => s.pincode);
  const setSaved = usePincodeStore((s) => s.setPincode);
  // null = user hasn't typed yet, so show the remembered pincode.
  const [draft, setDraft] = useState<string | null>(null);
  const [checked, setChecked] = useState<string | null>(null);

  const value = draft ?? (mounted ? saved : "");
  const target = checked ?? (draft === null && mounted && saved ? saved : null);
  const result = target ? checkPincode(target) : null;
  const ok = result && (result.status === "local" || result.status === "regional");

  return (
    <div className={cn(!compact && "rounded-card border bg-surface p-4", className)}>
      <label htmlFor={`${id}-pin`} className="flex items-center gap-2 text-small font-semibold text-ink">
        <MapPin className="size-4" aria-hidden="true" /> Delivery &amp; installation
      </label>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(value);
          if (checkPincode(value).status !== "invalid") setSaved(value);
        }}
      >
        <input
          id={`${id}-pin`}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={value}
          onChange={(e) => {
            setDraft(e.target.value.replace(/\D/g, ""));
            setChecked(null);
          }}
          placeholder="Enter pincode"
          aria-describedby={result ? `${id}-result` : undefined}
          aria-invalid={result?.status === "invalid" || undefined}
          className="price h-11 min-w-0 flex-1 rounded-control border border-border-strong bg-surface px-3 text-base tracking-wide outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-3 focus:ring-ring/20 sm:text-sm"
        />
        <Button type="submit" variant="outline">
          Check
        </Button>
      </form>
      <div id={`${id}-result`} aria-live="polite">
        {result && (
          <div className={cn("mt-3 flex gap-2 text-small", ok ? "text-success" : "text-primary")}>
            {ok ? (
              result.status === "local" ? (
                <Truck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )
            ) : (
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            )}
            <p>
              <span className="font-semibold">{result.message}</span>
              {"detail" in result && <span className="block text-ink-muted">{result.detail}</span>}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
