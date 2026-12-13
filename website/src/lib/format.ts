const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const indianNumber = new Intl.NumberFormat("en-IN");

/** ₹1,24,990 – Indian digit grouping */
export function formatINR(value: number) {
  return inr.format(Math.round(value));
}

/** 1,23,456 */
export function formatNumber(value: number) {
  return indianNumber.format(value);
}

export function discountPercent(price: number, mrp: number) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/* ---------------------------------------------------------------------------
 * EMI — placeholder maths until the finance partner's plans are wired in.
 * The UI only ever calls emiPerMonth / isEmiEligible, so real plans can
 * replace this without touching components.
 * ------------------------------------------------------------------------- */
export const EMI_MIN_PRICE = 10000;
export const EMI_MONTHS = 6;

export function emiPerMonth(price: number, months = EMI_MONTHS) {
  return Math.ceil(price / months);
}

export function isEmiEligible(price: number) {
  return price >= EMI_MIN_PRICE;
}
