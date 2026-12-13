"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { FormField, fieldClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ERP_API_URL } from "@/lib/erp";

const topics = ["Product enquiry", "Service / warranty", "Installation", "Order status", "Other"];

export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", topic: topics[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    if (form.message.trim().length < 5) errs.message = "Please tell us how we can help";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${ERP_API_URL}/website/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CONTACT",
          name: form.name.trim(),
          phone: form.phone.trim(),
          topic: form.topic,
          message: form.message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast.error(json?.error || "Could not send enquiry");
        return;
      }
      setSent(true);
      toast.success("Enquiry saved", { description: `Ref ${json.lead?.leadNo || ""} – We'll get back to you shortly.` });
    } catch {
      toast.error("Unable to reach server.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center py-10 text-center animate-in fade-in-0">
        <CheckCircle2 className="size-14 text-success" />
        <h3 className="mt-3 text-h3 font-bold text-ink">Thanks, {form.name.split(" ")[0]}!</h3>
        <p className="mt-1 text-small text-ink-muted">We&apos;ll call you back on +91 {form.phone} during store hours.</p>
        <Button variant="outline" className="mt-5" onClick={() => { setSent(false); setForm({ name: "", phone: "", topic: topics[0], message: "" }); }}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <FormField id="c-name" label="Your name" required error={errors.name}>
        <Input id="c-name" className={fieldClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} autoComplete="name" />
      </FormField>
      <FormField id="c-phone" label="Mobile number" required error={errors.phone}>
        <Input id="c-phone" inputMode="numeric" maxLength={10} className={fieldClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} aria-invalid={!!errors.phone} autoComplete="tel-national" />
      </FormField>
      <FormField id="c-topic" label="Topic" className="sm:col-span-2">
        <select id="c-topic" className={`${fieldClass} w-full border border-border-strong text-ink outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30`} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </FormField>
      <FormField id="c-message" label="Message" required error={errors.message} className="sm:col-span-2">
        <Textarea id="c-message" rows={4} className="rounded-control bg-surface text-[16px] md:text-small" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={!!errors.message} />
      </FormField>
      <div className="sm:col-span-2">
        <Button type="submit" size="xl" className="w-full sm:w-auto" disabled={submitting}>
          <Send /> {submitting ? "Sending..." : "Send message"}
        </Button>
      </div>
    </form>
  );
}
