import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/page-header";
import { CompareView } from "./compare-view";

export const metadata: Metadata = {
  title: "Compare Models",
  description: "Compare appliance models side by side – price, capacity, energy rating and specifications.",
  robots: { index: false },
};

export default function ComparePage() {
  return (
    <div className="container-page py-6 pb-16 sm:py-8">
      <Breadcrumbs items={[{ label: "Compare" }]} />
      <h1 className="mb-1 mt-3 text-h1 font-bold tracking-tight sm:text-h1-lg">Compare models</h1>
      <p className="mb-6 text-small text-ink-muted">Up to 4 models from the same category, side by side.</p>
      <CompareView />
    </div>
  );
}
