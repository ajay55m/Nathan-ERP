import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-20 text-center sm:py-28">
      <p className="price font-heading text-display-lg font-extrabold text-border-strong" aria-hidden="true">
        404
      </p>
      <h1 className="mt-2 text-h1 font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-md text-body text-ink-muted">
        The page or model you&apos;re looking for may have moved, or the model may have been replaced by a newer one.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/products">
            <Search aria-hidden="true" /> Browse products
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">
            <Home aria-hidden="true" /> Go home
          </Link>
        </Button>
      </div>
    </div>
  );
}
