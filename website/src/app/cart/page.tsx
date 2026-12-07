import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/page-header";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <div className="container-page py-6 pb-16 sm:py-8">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <h1 className="mb-6 mt-3 font-heading text-3xl font-bold text-brand-navy">Shopping cart</h1>
      <CartView />
    </div>
  );
}
