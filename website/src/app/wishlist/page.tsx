import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/page-header";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description: "Appliances you've saved at Nathan Agencies, Thuckalay.",
  robots: { index: false },
};

export default function WishlistPage() {
  return (
    <div className="container-page py-6 pb-16 sm:py-8">
      <Breadcrumbs items={[{ label: "Wishlist" }]} />
      <h1 className="mb-1 mt-3 text-h1 font-bold tracking-tight sm:text-h1-lg">Your wishlist</h1>
      <p className="mb-6 text-small text-ink-muted">Saved on this device. Prices update automatically.</p>
      <WishlistView />
    </div>
  );
}
