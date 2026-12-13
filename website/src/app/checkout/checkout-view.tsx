"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShoppingBag,
  Smartphone,
  Wrench,
} from "lucide-react";
import { OrderSummary } from "@/components/shop/order-summary";
import { ProductImage } from "@/components/shop/product-image";
import { EmptyState } from "@/components/shop/states";
import { FormField, describedBy, fieldClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/use-mounted";
import { useStickyBarOffset } from "@/hooks/use-sticky-bar";
import { ERP_API_URL, getSavedCustomer, getWebsiteSessionId, saveCustomerSession } from "@/lib/erp";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getCartTotals, getDeliveryFee, useCartStore } from "@/store/cart-store";

const towns = ["Thuckalay", "Marthandam", "Nagercoil", "Kuzhithurai", "Colachel", "Kollencode", "Other"];
const timeSlots = [
  { id: "morning", label: "Morning", time: "9 AM – 12 PM" },
  { id: "afternoon", label: "Afternoon", time: "12 PM – 4 PM" },
  { id: "evening", label: "Evening", time: "4 PM – 8 PM" },
];
const INSTALLATION_FEE = 0; // free – shown as a line item for transparency

type Payment = "cod" | "upi" | "card";

interface Address {
  name: string;
  phone: string;
  line1: string;
  landmark: string;
  town: string;
  pincode: string;
  type: "home" | "shop";
}

const selectableCard =
  "rounded-control border bg-surface transition-colors duration-150 hover:border-border-strong has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border bg-surface p-5 sm:p-6" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-5 flex items-center gap-3 text-h3 font-bold">
        <span className="price grid size-8 place-items-center rounded-full bg-ink text-small text-surface" aria-hidden="true">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function nextDays(count: number) {
  const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    const [weekday, ...rest] = fmt.format(d).split(" ");
    return { id: d.toISOString().slice(0, 10), weekday: weekday.replace(",", ""), date: rest.join(" "), isSunday: d.getDay() === 0 };
  });
}

export function CheckoutView() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [address, setAddress] = useState<Address>({
    name: "",
    phone: "",
    line1: "",
    landmark: "",
    town: "Thuckalay",
    pincode: "629175",
    type: "home",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Address | "upi" | "card", string>>>({});
  const days = useMemo(() => (mounted ? nextDays(4) : []), [mounted]);
  const [day, setDay] = useState<string>("");
  const [slot, setSlot] = useState("morning");
  const [installation, setInstallation] = useState(true);
  const [payment, setPayment] = useState<Payment>("cod");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<{ id: string; total: number; saleOrderNo?: string; invoiceNo?: string } | null>(null);

  useEffect(() => {
    const saved = getSavedCustomer();
    if (saved) {
      setAddress((a) => ({
        ...a,
        name: a.name || saved.name || "",
        phone: a.phone || saved.mobile || "",
        town: a.town || saved.city || "Thuckalay",
      }));
    }
  }, []);

  useStickyBarOffset(mounted && items.length > 0 && !order);

  const selectedDay = day || days[0]?.id;

  if (!mounted) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]" aria-busy="true" aria-label="Loading checkout">
        <div className="min-w-0 space-y-5">
          <Skeleton className="h-80 rounded-card" />
          <Skeleton className="h-56 rounded-card" />
        </div>
        <Skeleton className="h-96 rounded-card" />
      </div>
    );
  }

  if (!items.length && !order) {
    return (
      <EmptyState icon={ShoppingBag} title="Nothing to check out" description="Your cart is empty. Add a product to place an order.">
        <Button asChild size="lg">
          <Link href="/products">Browse products</Link>
        </Button>
      </EmptyState>
    );
  }

  const set = (k: keyof Address, v: string) => {
    setAddress((a) => ({ ...a, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function validate() {
    const e: typeof errors = {};
    if (address.name.trim().length < 2) e.name = "Please enter your full name";
    if (!/^[6-9]\d{9}$/.test(address.phone)) e.phone = "Enter a valid 10-digit mobile number";
    if (address.line1.trim().length < 5) e.line1 = "Please enter house no. & street";
    if (!/^\d{6}$/.test(address.pincode)) e.pincode = "Enter a valid 6-digit pincode";
    if (payment === "upi" && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) e.upi = "Enter a valid UPI ID, e.g. name@okaxis";
    if (payment === "card") {
      const digits = card.number.replace(/\s/g, "");
      if (digits.length < 15 || !/^\d{2}\/\d{2}$/.test(card.expiry) || !/^\d{3,4}$/.test(card.cvv) || !card.name.trim())
        e.card = "Please complete all card details";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function placeOrder(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) {
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
        first?.scrollIntoView({ behavior: "smooth", block: "center" });
        first?.focus({ preventScroll: true });
      });
      return;
    }
    const { subtotal } = getCartTotals(items);
    const total = subtotal + getDeliveryFee(subtotal);
    setSubmitting(true);
    try {
      const res = await fetch(`${ERP_API_URL}/website/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: getWebsiteSessionId(),
          customerName: address.name.trim(),
          customerMobile: address.phone.trim(),
          addressLine1: address.line1.trim(),
          landmark: address.landmark.trim() || null,
          town: address.town,
          pincode: address.pincode.trim(),
          addressType: address.type,
          deliveryDate: selectedDay,
          deliverySlot: slot,
          installation,
          paymentMode: payment.toUpperCase(),
          upiId: payment === "upi" ? upiId.trim() : null,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        toast.error(data?.error || "We couldn't place your order. Please try again or call the store.");
        return;
      }
      saveCustomerSession({
        id: data.order?.customerId,
        name: address.name.trim(),
        mobile: address.phone.trim(),
        city: address.town,
        address: [address.line1, address.landmark, address.town, address.pincode].filter(Boolean).join(", "),
      });
      setOrder({
        id: data.order.orderNo,
        total: Number(data.order.total || total),
        saleOrderNo: data.saleOrderNo,
        invoiceNo: data.invoiceNo,
      });
      clearCart();
      toast.success("Order confirmed", { description: `Order ${data.order.orderNo} has been placed.` });
    } catch {
      toast.error("We couldn't reach our order system. Check your connection or call the store to order.");
    } finally {
      setSubmitting(false);
    }
  }

  const slotDay = days.find((d) => d.id === selectedDay);
  const { subtotal } = getCartTotals(items);
  const grandTotal = subtotal + getDeliveryFee(subtotal) + (installation ? INSTALLATION_FEE : 0);

  return (
    <>
      <form
        id="checkout-form"
        onSubmit={placeOrder}
        noValidate
        className="grid gap-6 pb-24 lg:grid-cols-[1fr_380px] lg:items-start lg:pb-0"
      >
        <div className="space-y-5">
          <Step n={1} title="Delivery address">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Full name" required error={errors.name}>
                <Input
                  id="name"
                  className={fieldClass}
                  value={address.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={describedBy("name", errors.name)}
                  autoComplete="name"
                />
              </FormField>
              <FormField id="phone" label="Mobile number" required error={errors.phone} hint="We'll call before delivery">
                <div className="flex">
                  <span className="grid h-11 place-items-center rounded-l-control border border-r-0 border-border-strong bg-surface-subtle px-3 text-small text-ink-muted">
                    +91
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className={cn(fieldClass, "rounded-l-none")}
                    value={address.phone}
                    onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))}
                    aria-invalid={!!errors.phone}
                    aria-describedby={describedBy("phone", errors.phone, "hint")}
                    autoComplete="tel-national"
                  />
                </div>
              </FormField>
              <FormField id="line1" label="House no., building, street" required error={errors.line1} className="sm:col-span-2">
                <Input
                  id="line1"
                  className={fieldClass}
                  value={address.line1}
                  onChange={(e) => set("line1", e.target.value)}
                  aria-invalid={!!errors.line1}
                  aria-describedby={describedBy("line1", errors.line1)}
                  autoComplete="address-line1"
                />
              </FormField>
              <FormField id="landmark" label="Area / landmark" className="sm:col-span-2">
                <Input
                  id="landmark"
                  className={fieldClass}
                  placeholder="e.g. Near Padmanabhapuram Palace"
                  value={address.landmark}
                  onChange={(e) => set("landmark", e.target.value)}
                  autoComplete="address-line2"
                />
              </FormField>
              <FormField id="town" label="Town / city" required>
                <select
                  id="town"
                  className={cn(
                    fieldClass,
                    "w-full border border-border-strong text-ink outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30",
                  )}
                  value={address.town}
                  onChange={(e) => set("town", e.target.value)}
                >
                  {towns.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </FormField>
              <FormField id="pincode" label="Pincode" required error={errors.pincode}>
                <Input
                  id="pincode"
                  inputMode="numeric"
                  maxLength={6}
                  className={fieldClass}
                  value={address.pincode}
                  onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))}
                  aria-invalid={!!errors.pincode}
                  aria-describedby={describedBy("pincode", errors.pincode)}
                  autoComplete="postal-code"
                />
              </FormField>
            </div>
            <fieldset className="mt-5">
              <legend className="mb-2 text-small font-semibold text-ink">Address type</legend>
              <div className="flex gap-2">
                {(["home", "shop"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("type", t)}
                    className={cn(
                      "h-11 rounded-full border px-5 text-small font-medium capitalize transition-colors duration-150",
                      address.type === t ? "border-ink bg-ink text-surface" : "border-border-strong bg-surface text-ink hover:bg-surface-subtle",
                    )}
                    aria-pressed={address.type === t}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
          </Step>

          <Step n={2} title="Delivery slot">
            <fieldset>
              <legend className="mb-2 text-small font-semibold text-ink">Choose a date</legend>
              <div className="grid grid-cols-4 gap-2">
                {days.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDay(d.id);
                      if (d.isSunday) setSlot("morning");
                    }}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center rounded-control border px-1 py-2 transition-colors duration-150",
                      selectedDay === d.id
                        ? "border-primary bg-primary-soft"
                        : "border-border bg-surface hover:border-border-strong",
                    )}
                    aria-pressed={selectedDay === d.id}
                  >
                    <span className="text-caption text-ink-muted">{d.weekday}</span>
                    <span className="text-small font-bold text-ink">{d.date}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            {slotDay?.isSunday && (
              <p className="mt-2 text-caption text-offer-ink">Sunday deliveries are limited to the morning slot.</p>
            )}
            <fieldset className="mt-5">
              <legend className="mb-2 text-small font-semibold text-ink">Choose a time</legend>
              <RadioGroup value={slot} onValueChange={setSlot} className="grid gap-2 sm:grid-cols-3">
                {timeSlots.map((s) => {
                  const disabled = slotDay?.isSunday && s.id !== "morning";
                  return (
                    <Label
                      key={s.id}
                      htmlFor={`slot-${s.id}`}
                      className={cn(
                        selectableCard,
                        "flex min-h-14 cursor-pointer items-center gap-3 p-3 font-normal",
                        disabled && "cursor-not-allowed opacity-50",
                      )}
                    >
                      <RadioGroupItem value={s.id} id={`slot-${s.id}`} disabled={disabled} />
                      <span>
                        <span className="block text-small font-semibold text-ink">{s.label}</span>
                        <span className="text-caption text-ink-muted">{s.time}</span>
                      </span>
                    </Label>
                  );
                })}
              </RadioGroup>
            </fieldset>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-control bg-surface-subtle p-4 text-small">
              <Checkbox checked={installation} onCheckedChange={(v) => setInstallation(v === true)} className="mt-0.5" />
              <span>
                <span className="flex items-center gap-1.5 font-semibold text-ink">
                  <Wrench className="size-4" aria-hidden="true" /> I need installation / demo
                </span>
                <span className="text-ink-muted">We&apos;ll coordinate with the brand technician after delivery.</span>
              </span>
            </label>
          </Step>

          <Step n={3} title="Payment method">
            <RadioGroup value={payment} onValueChange={(v) => setPayment(v as Payment)} className="gap-3" aria-label="Payment method">
              {[
                { id: "cod", icon: Banknote, title: "Cash on delivery", text: "Pay by cash or UPI when the product arrives" },
                { id: "upi", icon: Smartphone, title: "UPI", text: "Google Pay, PhonePe, Paytm or any UPI app" },
                { id: "card", icon: CreditCard, title: "Credit / debit card", text: "Visa, Mastercard, RuPay · EMI on select cards" },
              ].map(({ id, icon: Icon, title, text }) => (
                <div key={id} className={selectableCard}>
                  <Label htmlFor={`pay-${id}`} className="flex min-h-16 cursor-pointer items-center gap-3 p-4 font-normal">
                    <RadioGroupItem value={id} id={`pay-${id}`} />
                    <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-subtle text-ink">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-small font-semibold text-ink">{title}</span>
                      <span className="block text-caption text-ink-muted">{text}</span>
                    </span>
                  </Label>

                  {payment === "upi" && id === "upi" && (
                    <div className="border-t px-4 pb-4 pt-3">
                      <FormField id="upi" label="UPI ID" error={errors.upi}>
                        <Input
                          id="upi"
                          className={fieldClass}
                          placeholder="yourname@okaxis"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          aria-invalid={!!errors.upi}
                          aria-describedby={describedBy("upi", errors.upi)}
                        />
                      </FormField>
                    </div>
                  )}

                  {payment === "card" && id === "card" && (
                    <div className="grid gap-3 border-t px-4 pb-4 pt-3 sm:grid-cols-2">
                      <FormField id="card-number" label="Card number" className="sm:col-span-2">
                        <Input
                          id="card-number"
                          inputMode="numeric"
                          className={fieldClass}
                          placeholder="1234 5678 9012 3456"
                          value={card.number}
                          onChange={(e) =>
                            setCard((c) => ({
                              ...c,
                              number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(),
                            }))
                          }
                          aria-invalid={!!errors.card}
                          autoComplete="cc-number"
                        />
                      </FormField>
                      <FormField id="card-exp" label="Expiry (MM/YY)">
                        <Input
                          id="card-exp"
                          inputMode="numeric"
                          className={fieldClass}
                          placeholder="08/29"
                          value={card.expiry}
                          onChange={(e) => {
                            const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                            setCard((c) => ({ ...c, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }));
                          }}
                          autoComplete="cc-exp"
                        />
                      </FormField>
                      <FormField id="card-cvv" label="CVV">
                        <Input
                          id="card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          className={fieldClass}
                          placeholder="•••"
                          value={card.cvv}
                          onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, "") }))}
                          autoComplete="cc-csc"
                        />
                      </FormField>
                      <FormField id="card-name" label="Name on card" className="sm:col-span-2" error={errors.card}>
                        <Input
                          id="card-name"
                          className={fieldClass}
                          value={card.name}
                          onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                          aria-describedby={describedBy("card-name", errors.card)}
                          autoComplete="cc-name"
                        />
                      </FormField>
                    </div>
                  )}
                </div>
              ))}
            </RadioGroup>
            <p className="mt-4 flex items-center gap-2 text-caption text-ink-muted">
              <Lock className="size-3.5" aria-hidden="true" /> Your order goes straight to the Nathan Agencies store team.
            </p>
          </Step>
        </div>

        <div className="space-y-4 lg:sticky lg:top-32">
          <section className="rounded-card border bg-surface p-5" aria-labelledby="order-items">
            <h2 id="order-items" className="text-h3 font-bold">
              Items ({items.length})
            </h2>
            <ul className="mt-3 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-control border bg-surface">
                    <ProductImage src={i.image} alt="" sizes="56px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-caption text-ink">{i.name}</span>
                    <span className="text-caption text-ink-muted">Qty {i.quantity}</span>
                  </span>
                  <span className="price text-small font-semibold">{formatINR(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
          </section>
          <OrderSummary items={items} extraFee={installation ? { label: "Installation", amount: INSTALLATION_FEE } : undefined}>
            <Button type="submit" size="xl" className="hidden w-full lg:inline-flex" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Lock aria-hidden="true" />}
              {submitting ? "Placing order…" : "Place order"}
            </Button>
          </OrderSummary>
        </div>
      </form>

      {/* Mobile sticky place-order bar */}
      {!order && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-surface p-3 shadow-bar lg:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-caption text-ink-muted">To pay</p>
              <p className="price text-h3 font-bold text-ink">{formatINR(grandTotal)}</p>
            </div>
            <Button type="submit" form="checkout-form" size="lg" className="flex-1" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Lock aria-hidden="true" />}
              {submitting ? "Placing…" : "Place order"}
            </Button>
          </div>
        </div>
      )}

      <Dialog open={!!order} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="text-center sm:max-w-md">
          <DialogHeader className="items-center">
            <span className="mb-2 grid size-16 place-items-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-9" aria-hidden="true" />
            </span>
            <DialogTitle className="text-h2 font-bold">Order placed</DialogTitle>
            <DialogDescription className="text-body text-ink-muted">
              Order <span className="font-semibold text-ink">#{order?.id}</span> for{" "}
              <span className="price font-semibold text-ink">{order && formatINR(order.total)}</span> is confirmed.
              {slotDay && (
                <>
                  {" "}
                  Delivery on {slotDay.weekday}, {slotDay.date} ({timeSlots.find((s) => s.id === slot)?.time}).
                </>
              )}{" "}
              We&apos;ll call {address.phone ? `+91 ${address.phone}` : "you"} to confirm.
            </DialogDescription>
          </DialogHeader>
          {(order?.saleOrderNo || order?.invoiceNo) && (
            <p className="rounded-control bg-surface-subtle p-3 text-caption text-ink-muted">
              Reference: {[order?.saleOrderNo, order?.invoiceNo].filter(Boolean).join(" · ")}
            </p>
          )}
          <DialogFooter className="gap-2 sm:justify-center">
            <Button asChild size="lg">
              <Link href="/">Back to home</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/products">Continue shopping</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
