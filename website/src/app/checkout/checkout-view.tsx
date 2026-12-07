"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShoppingBag,
  Smartphone,
  Wrench,
} from "lucide-react";
import { OrderSummary } from "@/components/cart/order-summary";
import { FormField, fieldClass } from "@/components/shared/form-field";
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
import { useMounted } from "@/hooks/use-mounted";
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

function Step({ n, title, icon: Icon, children }: { n: number; title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-white p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 font-heading text-lg font-bold text-brand-navy">
        <span className="grid size-8 place-items-center rounded-full bg-primary text-sm text-white">{n}</span>
        {title}
        <Icon className="ml-auto size-5 text-muted-foreground" />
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

  const selectedDay = day || days[0]?.id;

  if (!mounted) {
    return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />;
  }

  if (!items.length && !order) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed bg-white px-6 py-20 text-center">
        <ShoppingBag className="size-12 text-primary" />
        <h2 className="mt-4 font-heading text-2xl font-bold text-brand-navy">Nothing to checkout</h2>
        <p className="mt-2 text-muted-foreground">Your cart is empty. Add a few products first.</p>
        <Button asChild size="xl" className="mt-6">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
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
      document.querySelector("[aria-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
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
        toast.error(data?.error || "Could not place order with ERP");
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
      toast.success("Order confirmed!", { description: `Order ${data.order.orderNo} synced to ERP.` });
    } catch {
      toast.error("Unable to reach Nathan Agencies ERP server.");
    } finally {
      setSubmitting(false);
    }
  }

  const slotDay = days.find((d) => d.id === selectedDay);

  return (
    <>
      <form onSubmit={placeOrder} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-5">
          <Step n={1} title="Delivery address" icon={MapPin}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Full name" required error={errors.name}>
                <Input id="name" className={fieldClass} value={address.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} autoComplete="name" />
              </FormField>
              <FormField id="phone" label="Mobile number" required error={errors.phone} hint="We'll call before delivery">
                <div className="flex">
                  <span className="grid h-11 place-items-center rounded-l-lg border border-r-0 bg-slate-50 px-3 text-sm text-muted-foreground">+91</span>
                  <Input id="phone" inputMode="numeric" maxLength={10} className={cn(fieldClass, "rounded-l-none")} value={address.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.phone} autoComplete="tel-national" />
                </div>
              </FormField>
              <FormField id="line1" label="House no., building, street" required error={errors.line1} className="sm:col-span-2">
                <Input id="line1" className={fieldClass} value={address.line1} onChange={(e) => set("line1", e.target.value)} aria-invalid={!!errors.line1} autoComplete="address-line1" />
              </FormField>
              <FormField id="landmark" label="Area / landmark" className="sm:col-span-2">
                <Input id="landmark" className={fieldClass} placeholder="e.g. Near Padmanabhapuram Palace" value={address.landmark} onChange={(e) => set("landmark", e.target.value)} autoComplete="address-line2" />
              </FormField>
              <FormField id="town" label="Town / city" required>
                <select id="town" className={cn(fieldClass, "w-full border border-input outline-none focus:border-ring focus:ring-3 focus:ring-ring/50")} value={address.town} onChange={(e) => set("town", e.target.value)}>
                  {towns.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </FormField>
              <FormField id="pincode" label="Pincode" required error={errors.pincode}>
                <Input id="pincode" inputMode="numeric" maxLength={6} className={fieldClass} value={address.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.pincode} autoComplete="postal-code" />
              </FormField>
            </div>
            <div className="mt-4 flex gap-2">
              {(["home", "shop"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set("type", t)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                    address.type === t ? "border-primary bg-primary text-white" : "hover:border-primary/40",
                  )}
                  aria-pressed={address.type === t}
                >
                  {t}
                </button>
              ))}
            </div>
          </Step>

          <Step n={2} title="Delivery slot" icon={CalendarDays}>
            <p className="mb-2 text-sm font-semibold text-slate-700">Choose a date</p>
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
                    "flex flex-col items-center rounded-xl border px-1 py-2.5 transition-all",
                    selectedDay === d.id ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/40",
                  )}
                  aria-pressed={selectedDay === d.id}
                >
                  <span className="text-xs text-muted-foreground">{d.weekday}</span>
                  <span className="text-sm font-bold text-foreground">{d.date}</span>
                </button>
              ))}
            </div>
            {slotDay?.isSunday && (
              <p className="mt-2 text-xs text-brand-orange-dark">Sunday deliveries are limited to the morning slot.</p>
            )}
            <p className="mb-2 mt-5 text-sm font-semibold text-slate-700">Choose a time</p>
            <RadioGroup value={slot} onValueChange={setSlot} className="grid gap-2 sm:grid-cols-3">
              {timeSlots.map((s) => {
                const disabled = slotDay?.isSunday && s.id !== "morning";
                return (
                  <Label
                    key={s.id}
                    htmlFor={`slot-${s.id}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3 font-normal transition-all has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <RadioGroupItem value={s.id} id={`slot-${s.id}`} disabled={disabled} />
                    <span>
                      <span className="block text-sm font-semibold">{s.label}</span>
                      <span className="text-xs text-muted-foreground">{s.time}</span>
                    </span>
                  </Label>
                );
              })}
            </RadioGroup>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-blue-50/60 p-3.5 text-sm">
              <Checkbox checked={installation} onCheckedChange={(v) => setInstallation(v === true)} className="mt-0.5" />
              <span>
                <span className="flex items-center gap-1.5 font-semibold text-brand-navy">
                  <Wrench className="size-4" /> I need installation / demo
                </span>
                <span className="text-muted-foreground">Our team will coordinate with the brand technician after delivery.</span>
              </span>
            </label>
          </Step>

          <Step n={3} title="Payment method" icon={Lock}>
            <RadioGroup value={payment} onValueChange={(v) => setPayment(v as Payment)} className="gap-3">
              {[
                { id: "cod", icon: Banknote, title: "Cash on Delivery", text: "Pay by cash or UPI when the product arrives" },
                { id: "upi", icon: Smartphone, title: "UPI", text: "Google Pay, PhonePe, Paytm or any UPI app" },
                { id: "card", icon: CreditCard, title: "Credit / Debit Card", text: "Visa, Mastercard, RuPay · No Cost EMI on select cards" },
              ].map(({ id, icon: Icon, title, text }) => (
                <div key={id} className={cn("rounded-xl border transition-all", payment === id && "border-primary bg-primary/[0.03] ring-2 ring-primary/15")}>
                  <Label htmlFor={`pay-${id}`} className="flex cursor-pointer items-center gap-3 p-4 font-normal">
                    <RadioGroupItem value={id} id={`pay-${id}`} />
                    <span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">{title}</span>
                      <span className="block text-xs text-muted-foreground">{text}</span>
                    </span>
                  </Label>

                  {payment === "upi" && id === "upi" && (
                    <div className="border-t px-4 pb-4 pt-3 animate-in fade-in-0">
                      <div className="mb-3 flex flex-wrap gap-2">
                        {["Google Pay", "PhonePe", "Paytm", "BHIM"].map((app) => (
                          <span key={app} className="rounded-full border bg-white px-3 py-1 text-xs font-medium">{app}</span>
                        ))}
                      </div>
                      <FormField id="upi" label="UPI ID" error={errors.upi}>
                        <Input id="upi" className={fieldClass} placeholder="yourname@okaxis" value={upiId} onChange={(e) => setUpiId(e.target.value)} aria-invalid={!!errors.upi} />
                      </FormField>
                    </div>
                  )}

                  {payment === "card" && id === "card" && (
                    <div className="grid gap-3 border-t px-4 pb-4 pt-3 sm:grid-cols-2 animate-in fade-in-0">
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
                        <Input id="card-cvv" type="password" inputMode="numeric" maxLength={4} className={fieldClass} placeholder="•••" value={card.cvv} onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, "") }))} autoComplete="cc-csc" />
                      </FormField>
                      <FormField id="card-name" label="Name on card" className="sm:col-span-2" error={errors.card}>
                        <Input id="card-name" className={fieldClass} value={card.name} onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))} autoComplete="cc-name" />
                      </FormField>
                    </div>
                  )}
                </div>
              ))}
            </RadioGroup>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Order syncs directly with Nathan Agencies ERP &amp; WhatsApp desk.
            </p>
          </Step>
        </div>

        <div className="space-y-4 lg:sticky lg:top-40">
          <div className="rounded-2xl border bg-white p-5">
            <h2 className="font-heading font-bold text-brand-navy">Order items ({items.length})</h2>
            <ul className="mt-3 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border bg-slate-50">
                    <Image src={i.image} alt="" fill sizes="56px" unoptimized={i.image.endsWith(".svg")} className="object-cover" />
                    <span className="absolute -right-0 -top-0 grid size-5 place-items-center rounded-bl-lg bg-primary text-[10px] font-bold text-white">{i.quantity}</span>
                  </span>
                  <span className="line-clamp-2 flex-1 text-xs text-slate-700">{i.name}</span>
                  <span className="text-sm font-semibold">{formatINR(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
          <OrderSummary items={items} extraFee={installation ? { label: "Installation (free)", amount: INSTALLATION_FEE } : undefined}>
            <Button type="submit" size="xl" variant="accent" className="w-full" disabled={submitting}>
              <Lock /> {submitting ? "Placing order..." : "Place order"}
            </Button>
          </OrderSummary>
        </div>
      </form>

      <Dialog open={!!order} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="text-center sm:max-w-md">
          <DialogHeader className="items-center">
            <span className="mb-2 grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 animate-in zoom-in-50">
              <CheckCircle2 className="size-9" />
            </span>
            <DialogTitle className="font-heading text-2xl text-brand-navy">Order placed!</DialogTitle>
            <DialogDescription>
              Order <span className="font-semibold text-foreground">#{order?.id}</span> for{" "}
              <span className="font-semibold text-foreground">{order && formatINR(order.total)}</span> is confirmed.
              {slotDay && (
                <>
                  {" "}Delivery on {slotDay.weekday}, {slotDay.date} ({timeSlots.find((s) => s.id === slot)?.time}).
                </>
              )}{" "}
              We&apos;ll call {address.phone ? `+91 ${address.phone}` : "you"} to confirm.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
            Synced to ERP: {order?.saleOrderNo || "Sale Order"} ({order?.invoiceNo || "Invoice"})
          </p>
          <DialogFooter className="sm:justify-center">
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
