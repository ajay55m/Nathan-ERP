import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="font-heading text-7xl font-extrabold text-primary/15">404</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-brand-navy">Page not found</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        The page or product you&apos;re looking for may have moved or is no longer available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">
            <Home /> Go home
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/products">
            <Search /> Browse products
          </Link>
        </Button>
      </div>
    </div>
  );
}
