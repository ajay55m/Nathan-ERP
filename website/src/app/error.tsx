"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { ErrorState } from "@/components/shop/states";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page py-12 sm:py-16">
      <ErrorState
        title="This page didn't load"
        description={
          <>
            It may be a weak connection. Try again, or call us on{" "}
            <a href={site.phoneHref} className="price font-semibold text-ink underline">
              {site.phone}
            </a>
            .
          </>
        }
      >
        <Button size="lg" onClick={() => retry()}>
          <RotateCw aria-hidden="true" /> Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go to home</Link>
        </Button>
      </ErrorState>
    </div>
  );
}
