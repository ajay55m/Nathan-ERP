import { ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/format";
import { getCartTotals, getDeliveryFee } from "@/store/cart-store";
import type { CartItem } from "@/types";

export function OrderSummary({
  items,
  children,
  extraFee,
}: {
  items: CartItem[];
  children?: React.ReactNode;
  extraFee?: { label: string; amount: number };
}) {
  const { count, subtotal, mrpTotal, savings } = getCartTotals(items);
  const delivery = getDeliveryFee(subtotal);
  const total = subtotal + delivery + (extraFee?.amount ?? 0);

  return (
    <div className="rounded-2xl border bg-white p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-brand-navy">Price details</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-600">Price ({count} item{count === 1 ? "" : "s"})</dt>
          <dd>{formatINR(mrpTotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-600">Discount</dt>
          <dd className="text-emerald-600">− {formatINR(savings)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-600">Delivery charges</dt>
          <dd>
            {delivery === 0 ? (
              <span className="font-medium text-emerald-600">FREE</span>
            ) : (
              formatINR(delivery)
            )}
          </dd>
        </div>
        {extraFee && extraFee.amount > 0 && (
          <div className="flex justify-between">
            <dt className="text-slate-600">{extraFee.label}</dt>
            <dd>{formatINR(extraFee.amount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-dashed pt-3 text-base font-bold">
          <dt>Total amount</dt>
          <dd>{formatINR(total)}</dd>
        </div>
      </dl>
      {savings > 0 && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          🎉 You save {formatINR(savings)} on this order
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 text-emerald-600" />
        Genuine products · GST invoice · Brand warranty
      </p>
    </div>
  );
}
