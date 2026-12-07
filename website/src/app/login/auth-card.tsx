"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, LogIn, LogOut, Package, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { FormField, fieldClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ERP_API_URL, getSavedCustomer, saveCustomerSession, type WebsiteCustomerSession } from "@/lib/erp";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

function PasswordInput({ id, invalid, ...props }: React.ComponentProps<"input"> & { invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} className={cn(fieldClass, "pr-11")} aria-invalid={invalid} {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

interface TrackedOrder {
  id: string;
  orderNo: string;
  total: number | string;
  status: string;
  createdAt: string;
}

export function AuthCard() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [accountType, setAccountType] = useState<"customer" | "dealer">("customer");
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState<WebsiteCustomerSession | null>(null);
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const syncCustomerToCart = useCartStore((s) => s.syncCustomerToCart);

  useEffect(() => {
    const saved = getSavedCustomer();
    if (saved) {
      setSession(saved);
      if (saved.mobile) {
        fetch(`${ERP_API_URL}/website/orders/track?mobile=${encodeURIComponent(saved.mobile)}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((rows) => setOrders(Array.isArray(rows) ? rows : []))
          .catch(() => {});
      }
    }
  }, []);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const id = String(data.get("identifier") ?? "").trim();
    const pwd = String(data.get("password") ?? "");
    const errs: Record<string, string> = {};
    if (!/^[6-9]\d{9}$/.test(id) && !/^\S+@\S+\.\S+$/.test(id)) errs.identifier = "Enter a valid mobile number or email";
    if (pwd.length < 6) errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${ERP_API_URL}/website/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: id }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast.error(json?.error || "Account not found");
        return;
      }
      const nextSession: WebsiteCustomerSession = {
        id: json.customer.id,
        name: json.customer.name,
        mobile: json.customer.mobile,
        email: json.customer.email || undefined,
        city: json.customer.city || undefined,
        address: json.customer.address || undefined,
      };
      saveCustomerSession(nextSession);
      setSession(nextSession);
      setOrders(Array.isArray(json.orders) ? json.orders : []);
      syncCustomerToCart();
      toast.success(`Welcome back, ${nextSession.name}!`);
    } catch {
      toast.error("Unable to reach ERP authentication service.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const errs: Record<string, string> = {};
    const name = String(data.get("r-name") ?? "").trim();
    const phone = String(data.get("r-phone") ?? "").trim();
    const email = String(data.get("r-email") ?? "").trim();
    const shopName = String(data.get("r-shop") ?? "").trim();
    if (name.length < 2) errs["r-name"] = "Enter your name";
    if (!/^[6-9]\d{9}$/.test(phone)) errs["r-phone"] = "Enter a valid 10-digit mobile number";
    if (String(data.get("r-password") ?? "").length < 6) errs["r-password"] = "Use at least 6 characters";
    if (accountType === "dealer" && shopName.length < 2) errs["r-shop"] = "Enter your shop name";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${ERP_API_URL}/website/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: email || undefined,
          shopName: accountType === "dealer" ? shopName : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast.error(json?.error || "Could not create account");
        return;
      }
      const nextSession: WebsiteCustomerSession = {
        id: json.customer.id,
        name: json.customer.name,
        mobile: json.customer.mobile,
        email: json.customer.email || undefined,
        city: json.customer.city || undefined,
        address: json.customer.address || undefined,
      };
      saveCustomerSession(nextSession);
      setSession(nextSession);
      setOrders([]);
      syncCustomerToCart();
      toast.success("Account connected to Nathan Agencies!", { description: `Registered mobile +91 ${nextSession.mobile}` });
    } catch {
      toast.error("Unable to reach ERP server.");
    } finally {
      setSubmitting(false);
    }
  }

  if (session) {
    return (
      <div className="rounded-3xl border bg-white p-6 shadow-xl shadow-primary/5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-6" />
            </span>
            <div>
              <h1 className="font-heading text-xl font-bold text-brand-navy">{session.name}</h1>
              <p className="text-sm text-muted-foreground">+91 {session.mobile}{session.email ? ` • ${session.email}` : ""}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              saveCustomerSession(null);
              setSession(null);
              setOrders([]);
              toast.info("Signed out");
            }}
          >
            <LogOut className="size-4" /> Logout
          </Button>
        </div>

        <div className="mt-6 border-t pt-5">
          <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-slate-600">
            <Package className="size-4 text-primary" /> Recent website orders
          </h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No orders placed yet for +91 {session.mobile}.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-brand-navy">{o.orderNo}</span>
                    <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {o.status}
                    </span>
                  </div>
                  <span className="font-bold">{formatINR(Number(o.total || 0))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-xl shadow-primary/5 sm:p-8">
      <Tabs defaultValue="login" onValueChange={() => setErrors({})} className="gap-6">
        <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl bg-slate-100 p-1">
          <TabsTrigger value="login" className="h-full rounded-lg">Login</TabsTrigger>
          <TabsTrigger value="register" className="h-full rounded-lg">Register</TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <h1 className="font-heading text-2xl font-bold text-brand-navy">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Login to track orders and save your addresses.</p>
          <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
            <FormField id="identifier" label="Mobile number or email" error={errors.identifier}>
              <Input id="identifier" name="identifier" className={fieldClass} aria-invalid={!!errors.identifier} autoComplete="username" />
            </FormField>
            <FormField id="password" label="Password" error={errors.password}>
              <PasswordInput id="password" name="password" invalid={!!errors.password} autoComplete="current-password" />
            </FormField>
            <div className="flex items-center justify-between text-sm">
              <Label className="flex cursor-pointer items-center gap-2 font-normal text-slate-600">
                <Checkbox name="remember" defaultChecked /> Remember me
              </Label>
              <button type="button" className="font-medium text-primary hover:underline" onClick={() => toast.info("OTP login coming soon")}>
                Forgot password?
              </button>
            </div>
            <Button type="submit" size="xl" className="w-full" disabled={submitting}>
              <LogIn /> {submitting ? "Signing in..." : "Login"}
            </Button>
            <div className="relative py-1 text-center text-xs text-muted-foreground before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-border">
              <span className="relative bg-white px-3">or</span>
            </div>
            <Button type="button" size="xl" variant="outline" className="w-full" onClick={() => toast.info("OTP login is a UI demo")}>
              Login with OTP
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="register">
          <h1 className="font-heading text-2xl font-bold text-brand-navy">Create an account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Faster checkout, order tracking and exclusive offers.</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {(["customer", "dealer"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setAccountType(t)}
                aria-pressed={accountType === t}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm transition-all",
                  accountType === t ? "border-primary bg-primary/5 ring-2 ring-primary/15" : "hover:border-primary/40",
                )}
              >
                <span className="block font-semibold capitalize text-foreground">{t === "dealer" ? "Shop / Dealer" : "Customer"}</span>
                <span className="text-xs text-muted-foreground">{t === "dealer" ? "Wholesale pricing" : "For home use"}</span>
              </button>
            ))}
          </div>
          <form onSubmit={handleRegister} noValidate className="mt-5 space-y-4">
            <FormField id="r-name" label="Full name" error={errors["r-name"]}>
              <Input id="r-name" name="r-name" className={fieldClass} aria-invalid={!!errors["r-name"]} autoComplete="name" />
            </FormField>
            {accountType === "dealer" && (
              <div className="grid gap-4 sm:grid-cols-2 animate-in fade-in-0">
                <FormField id="r-shop" label="Shop name" error={errors["r-shop"]}>
                  <Input id="r-shop" name="r-shop" className={fieldClass} aria-invalid={!!errors["r-shop"]} autoComplete="organization" />
                </FormField>
                <FormField id="r-gst" label="GST number (optional)">
                  <Input id="r-gst" name="r-gst" maxLength={15} className={cn(fieldClass, "uppercase")} />
                </FormField>
              </div>
            )}
            <FormField id="r-phone" label="Mobile number" error={errors["r-phone"]}>
              <Input id="r-phone" name="r-phone" inputMode="numeric" maxLength={10} className={fieldClass} aria-invalid={!!errors["r-phone"]} autoComplete="tel-national" />
            </FormField>
            <FormField id="r-email" label="Email (optional)">
              <Input id="r-email" name="r-email" type="email" className={fieldClass} autoComplete="email" />
            </FormField>
            <FormField id="r-password" label="Password" error={errors["r-password"]}>
              <PasswordInput id="r-password" name="r-password" invalid={!!errors["r-password"]} autoComplete="new-password" />
            </FormField>
            <Button type="submit" size="xl" variant="accent" className="w-full" disabled={submitting}>
              <UserPlus /> {submitting ? "Creating account..." : "Create account"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
      <p className="mt-6 text-center text-xs text-muted-foreground">Connected to Nathan Agencies ERP customer accounts.</p>
    </div>
  );
}
