import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingSkeleton } from "@/components/product/listing-skeleton";
import { ProductsBrowser } from "./products-browser";

export const metadata: Metadata = {
  title: "All Products",
  description:
    "Shop TVs, ACs, refrigerators, washing machines, fans, kitchen appliances, lights, switches & wires at Nathan Agencies, Thuckalay.",
};

export default function ProductsPage() {
  return (
    // Search params are only known at request time, so the listing streams in.
    <Suspense fallback={<ListingSkeleton />}>
      <ProductsBrowser />
    </Suspense>
  );
}
