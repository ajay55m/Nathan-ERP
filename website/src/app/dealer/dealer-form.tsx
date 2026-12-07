"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/icons";
import { FormField, fieldClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { brands, categories } from "@/lib/data";
import { ERP_API_URL } from "@/lib/erp";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const GST_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const businessTypes = ["Electrical shop", "Appliance retailer", "Electrical contractor", "Builder / Project", "Other"];

interface Line {
  id: number;
  item: string;
  brand: string;
  quantity: string;
}

type Errors = Partial<Record<"shopName" | "ownerName" | "phone" | "gst" | "city" | "lines" | "categories", string>>;

export function DealerForm() {
  const [form, setForm] = useState({
    shopName: "",
    ownerName: "",
    phone: "",
    email: "",
    gst: "",
    city: "",
    businessType: businessTypes[0],
    message: "",
  });
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([{ id: 1, item: "", brand: "", quantity: "" }]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as keyof Errors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const updateLine = (id: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  function validate() {
    const e: Errors = {};
    if (form.shopName.trim().length < 2) e.shopName = "Enter your shop / company name";
    if (form.ownerName.trim().length < 2) e.ownerName = "Enter contact person's name";
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit mobile number";
    if (form.gst && !GST_REGEX.test(form.gst)) e.gst = "GSTIN should be 15 characters, e.g. 33ABCDE1234F1Z5";
    if (!form.city.trim()) e.city = "Enter your town / city";
    if (!selectedCats.length) e.categories = "Select at least one product category";
    if (!lines.some((l) => l.item.trim() && Number(l.quantity) > 0))
      e.lines = "Add at least one product with quantity";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${ERP_API_URL}/website/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "DEALER",
          name: form.ownerName.trim(),
          ownerName: form.ownerName.trim(),
          shopName: form.shopName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || null,
          gstin: form.gst.trim() || null,
          city: form.city.trim(),
          businessType: form.businessType,
          categories: selectedCats,
          items: lines.filter((l) => l.item.trim()),
          message: form.message.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast.error(json?.error || "Could not submit dealer enquiry");
        return;
      }
      setSubmitted(json.lead?.leadNo || `DQ${Date.now().toString().slice(-6)}`);
      toast.success("Dealer enquiry logged in ERP!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Unable to reach ERP server.");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappText = () => {
    const items = lines
      .filter((l) => l.item.trim())
      .map((l) => `• ${l.item}${l.brand ? ` (${l.brand})` : ""} – Qty ${l.quantity}`)
      .join("\n");
    return `Dealer enquiry\nShop: ${form.shopName}\nContact: ${form.ownerName}, ${form.phone}\nGSTIN: ${form.gst || "N/A"}\nCity: ${form.city}\nItems:\n${items}`;
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center rounded-3xl border bg-white px-6 py-14 text-center animate-in fade-in-0 zoom-in-95">
        <span className="grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-9" />
        </span>
        <h2 className="mt-4 font-heading text-2xl font-bold text-brand-navy">Enquiry received!</h2>
        <p className="mt-2 max-w-md text-muted-foreground">
          Thank you, {form.ownerName}. Reference <span className="font-semibold text-foreground">#{submitted}</span>. Our
          wholesale team will share a quotation for <span className="font-semibold text-foreground">{form.shopName}</span> within 24 working hours.
        </p>
        <p className="mt-3 text-xs text-emerald-700">Saved directly to the Nathan Agencies wholesale ERP queue.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="whatsapp" size="lg">
            <a href={whatsappLink(whatsappText())} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4" /> Also send on WhatsApp
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={() => setSubmitted(null)}>
            Send another enquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-3xl border bg-white p-5 sm:p-8">
      <div>
        <h2 className="font-heading text-xl font-bold text-brand-navy">Business details</h2>
        <p className="mt-1 text-sm text-muted-foreground">Tell us about your shop so we can share the right price slab.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="shopName" label="Shop / company name" required error={errors.shopName}>
          <Input id="shopName" className={fieldClass} value={form.shopName} onChange={(e) => set("shopName", e.target.value)} aria-invalid={!!errors.shopName} autoComplete="organization" />
        </FormField>
        <FormField id="ownerName" label="Contact person" required error={errors.ownerName}>
          <Input id="ownerName" className={fieldClass} value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} aria-invalid={!!errors.ownerName} autoComplete="name" />
        </FormField>
        <FormField id="phone" label="Mobile / WhatsApp number" required error={errors.phone}>
          <Input id="phone" inputMode="numeric" maxLength={10} className={fieldClass} placeholder="10-digit number" value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.phone} autoComplete="tel-national" />
        </FormField>
        <FormField id="email" label="Email (optional)">
          <Input id="email" type="email" className={fieldClass} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
        </FormField>
        <FormField id="gst" label="GST number" error={errors.gst} hint="Required for GST invoice & input credit">
          <Input id="gst" maxLength={15} className={cn(fieldClass, "uppercase tracking-wider")} placeholder="33ABCDE1234F1Z5" value={form.gst} onChange={(e) => set("gst", e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ""))} aria-invalid={!!errors.gst} />
        </FormField>
        <FormField id="city" label="Town / city" required error={errors.city}>
          <Input id="city" className={fieldClass} placeholder="e.g. Marthandam" value={form.city} onChange={(e) => set("city", e.target.value)} aria-invalid={!!errors.city} autoComplete="address-level2" />
        </FormField>
        <FormField id="businessType" label="Type of business" className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {businessTypes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => set("businessType", t)}
                aria-pressed={form.businessType === t}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  form.businessType === t ? "border-primary bg-primary text-white" : "hover:border-primary/40 hover:bg-secondary",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </FormField>
      </div>

      <div className="border-t pt-6">
        <h2 className="font-heading text-xl font-bold text-brand-navy">Products required</h2>
        <p className="mt-1 text-sm text-muted-foreground">Select categories and list the items with approximate quantities.</p>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {categories.map((c) => {
            const checked = selectedCats.includes(c.slug);
            return (
              <Label
                key={c.slug}
                htmlFor={`cat-${c.slug}`}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors",
                  checked ? "border-primary bg-primary/5 text-primary" : "hover:border-primary/40",
                )}
              >
                <Checkbox
                  id={`cat-${c.slug}`}
                  checked={checked}
                  onCheckedChange={() => {
                    setSelectedCats((s) => (checked ? s.filter((x) => x !== c.slug) : [...s, c.slug]));
                    setErrors((e) => ({ ...e, categories: undefined }));
                  }}
                />
                {c.shortName}
              </Label>
            );
          })}
        </div>
        {errors.categories && <p className="mt-2 text-xs font-medium text-destructive">{errors.categories}</p>}

        <div className="mt-5 space-y-3">
          <div className="hidden grid-cols-[1fr_160px_120px_40px] gap-3 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
            <span>Product / description</span>
            <span>Preferred brand</span>
            <span>Quantity</span>
            <span />
          </div>
          {lines.map((l, idx) => (
            <div key={l.id} className="grid grid-cols-[1fr_96px] gap-2 rounded-xl border bg-slate-50/60 p-3 sm:grid-cols-[1fr_160px_120px_40px] sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0">
              <Input
                aria-label={`Product ${idx + 1}`}
                className={cn(fieldClass, "col-span-2 sm:col-span-1")}
                placeholder="e.g. 1.5 sq mm FR wire, 90 m coils"
                value={l.item}
                onChange={(e) => {
                  updateLine(l.id, { item: e.target.value });
                  setErrors((er) => ({ ...er, lines: undefined }));
                }}
              />
              <select
                aria-label={`Brand for product ${idx + 1}`}
                className={cn(fieldClass, "w-full border border-input outline-none focus:border-ring focus:ring-3 focus:ring-ring/50")}
                value={l.brand}
                onChange={(e) => updateLine(l.id, { brand: e.target.value })}
              >
                <option value="">Any brand</option>
                {brands.map((b) => (
                  <option key={b.slug}>{b.name}</option>
                ))}
              </select>
              <div className="flex gap-2 sm:contents">
                <Input
                  aria-label={`Quantity for product ${idx + 1}`}
                  inputMode="numeric"
                  className={fieldClass}
                  placeholder="Qty"
                  value={l.quantity}
                  onChange={(e) => updateLine(l.id, { quantity: e.target.value.replace(/\D/g, "") })}
                />
                <button
                  type="button"
                  onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((x) => x.id !== l.id) : ls))}
                  disabled={lines.length === 1}
                  className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-red-50 hover:text-destructive disabled:opacity-30"
                  aria-label={`Remove product ${idx + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
          {errors.lines && <p className="text-xs font-medium text-destructive">{errors.lines}</p>}
          <Button
            type="button"
            variant="outline"
            onClick={() => setLines((ls) => [...ls, { id: Math.max(...ls.map((x) => x.id)) + 1, item: "", brand: "", quantity: "" }])}
            disabled={lines.length >= 15}
          >
            <Plus /> Add another product
          </Button>
        </div>
      </div>

      <FormField id="message" label="Additional notes">
        <Textarea id="message" rows={4} className="rounded-lg bg-white text-[15px] md:text-sm" placeholder="Delivery location, required date, credit terms, etc." value={form.message} onChange={(e) => set("message", e.target.value)} />
      </FormField>

      <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">By submitting you agree to be contacted by our sales team on phone / WhatsApp.</p>
        <Button type="submit" size="xl" variant="accent" disabled={submitting}>
          <Send /> {submitting ? "Submitting..." : "Request wholesale price"}
        </Button>
      </div>
    </form>
  );
}
