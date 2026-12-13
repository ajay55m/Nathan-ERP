import { ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/format";
import { site } from "@/lib/site";
import { getCartTotals, getDeliveryFee } from "@/store/cart-store";
import type { CartItem } from "@/types";

/** Price breakdown card used on cart and checkout. */
export function OrderSummary({
  items,
  children,
  extraFee,
  title = "Order summary",
}: {
  items: CartItem[];
  children?: React.ReactNode;
  extraFee?: { label: string; amount: number };
  title?: string;
}) {
  const { count, subtotal, mrpTotal, savings } = getCartTotals(items);
  const delivery = getDeliveryFee(subtotal);
  const total = subtotal + delivery + (extraFee?.amount ?? 0);

  return (
    <section className="rounded-card border bg-surface p-5 sm:p-6" aria-labelledby="summary-title">
      <h2 id="summary-title" className="text-h3 font-bold">
        {title}
      </h2>
      <dl className="price mt-4 space-y-3 text-small">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">
            MRP ({count} item{count === 1 ? "" : "s"})
          </dt>
          <dd>{formatINR(mrpTotal)}</dd>
        </div>
        {savings > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Discount</dt>
            <dd className="font-medium text-primary">− {formatINR(savings)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">Delivery</dt>
          <dd>{delivery === 0 ? <span className="font-semibold text-success">Free</span> : formatINR(delivery)}</dd>
        </div>
        {extraFee && (
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">{extraFee.label}</dt>
            <dd>
              {extraFee.amount === 0 ? <span className="font-semibold text-success">Free</span> : formatINR(extraFee.amount)}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-4 border-t pt-4">
          <dt className="text-body font-semibold text-ink">Total</dt>
          <dd className="font-heading text-h2 font-bold text-ink">{formatINR(total)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-right text-caption text-ink-subtle">Inclusive of all taxes</p>
      {savings > 0 && (
        <p className="price mt-4 rounded-xl bg-primary-soft px-4 py-3 text-small font-semibold text-primary">
          You save {formatINR(savings)} on this order
        </p>
      )}
      {children && <div className="mt-5 space-y-3">{children}</div>}
      <p className="mt-4 flex items-start gap-2 text-caption text-ink-muted">
        <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
        Genuine products with GST invoice and full brand warranty. Free delivery above{" "}
        {formatINR(site.freeDeliveryMin)} within {site.freeDeliveryRadiusKm} km.
      </p>
    </section>
  );
}
