import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/page-header";
import { CheckoutView } from "./checkout-view";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container-page py-6 pb-16 sm:py-8">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mb-6 mt-3 text-h1 font-bold tracking-tight sm:text-h1-lg">Checkout</h1>
      <CheckoutView />
    </div>
  );
}
