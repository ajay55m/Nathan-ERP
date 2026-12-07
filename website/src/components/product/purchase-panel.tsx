"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Zap } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { QuantitySelector } from "@/components/shared/quantity-selector";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types";

function deliveryMessage(pin: string) {
  if (!/^\d{6}$/.test(pin)) return { ok: false, text: "Enter a valid 6-digit pincode" };
  // 6291xx / 6292xx / 6293xx cover Thuckalay & nearby towns in Kanyakumari district.
  if (/^629[1-3]\d{2}$/.test(pin)) {
    return { ok: true, text: "Free delivery by tomorrow · Installation available" };
  }
  if (pin.startsWith("6")) {
    return { ok: true, text: "Delivery in 2–4 days · Shipping charges may apply" };
  }
  return { ok: false, text: "We currently deliver within Tamil Nadu & Kerala border areas" };
}

export function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const max = Math.min(10, Math.max(product.stock, 1));

  const enquiry = `Hi Nathan Agencies, I'm interested in:\n*${product.name}*\nPrice: ${formatINR(
    product.price,
  )}\nPlease share availability and best price.`;

  return (
    <div className="space-y-5">
      {/* Delivery check */}
      <div className="rounded-xl border bg-slate-50/60 p-4">
        <label htmlFor="pincode" className="flex items-center gap-1.5 text-sm font-semibold text-brand-navy">
          <MapPin className="size-4 text-primary" /> Check delivery
        </label>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setResult(deliveryMessage(pin));
          }}
        >
          <input
            id="pincode"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter pincode, e.g. 629175"
            className="h-10 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
          />
          <Button type="submit" variant="outline" size="lg">
            Check
          </Button>
        </form>
        {result && (
          <p className={`mt-2 text-sm ${result.ok ? "text-emerald-700" : "text-destructive"}`}>{result.text}</p>
        )}
      </div>

      {product.inStock && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-700">Quantity</span>
          <QuantitySelector value={qty} onChange={setQty} max={max} />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <AddToCartButton product={product} quantity={qty} size="xl" variant="outline" className="border-primary text-primary hover:bg-secondary hover:text-primary" />
        {product.inStock && (
          <Button
            size="xl"
            variant="accent"
            onClick={() => {
              addItem(product, qty);
              router.push("/checkout");
            }}
          >
            <Zap /> Buy now
          </Button>
        )}
      </div>
      <Button asChild size="xl" variant="whatsapp" className="w-full">
        <a href={whatsappLink(enquiry)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-5" /> Enquire on WhatsApp
        </a>
      </Button>
    </div>
  );
}
