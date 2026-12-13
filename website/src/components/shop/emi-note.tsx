import { CreditCard } from "lucide-react";
import { emiPerMonth, EMI_MONTHS, formatINR, isEmiEligible } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * "EMI from ₹X/month" — placeholder until finance plans are integrated.
 * Renders nothing for prices below the EMI threshold.
 */
export function EmiNote({
  price,
  className,
  detailed = false,
}: {
  price: number;
  className?: string;
  /** Longer copy for the product page. */
  detailed?: boolean;
}) {
  if (!isEmiEligible(price)) return null;
  return (
    <p className={cn("flex items-center gap-1.5 text-caption text-ink-muted", className)}>
      <CreditCard className="size-3.5 shrink-0" aria-hidden="true" />
      <span>
        EMI from <span className="price font-semibold text-ink">{formatINR(emiPerMonth(price))}</span>/month
        {detailed && <> · {EMI_MONTHS} months, no-cost on select cards</>}
      </span>
    </p>
  );
}
