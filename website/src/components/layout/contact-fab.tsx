"use client";

import { MessageCircle, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { site, whatsappLink } from "@/lib/site";

export const OPEN_CHAT_EVENT = "chat:open";

/**
 * Floating contact cluster, bottom-right:
 *   assistant (small) · call (phones only) · WhatsApp (primary)
 * Lifts above the sticky buy bar via the `fab-offset` utility.
 */
export function ContactFab() {
  const small =
    "grid size-12 place-items-center rounded-full border bg-surface text-ink shadow-fab transition-transform duration-150 hover:scale-105";

  return (
    <div className="fab-offset fixed right-4 z-40 flex flex-col items-center gap-3 sm:right-6">
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
        className={small}
        aria-label="Ask our shopping assistant"
        title="Ask our shopping assistant"
      >
        <MessageCircle className="size-5" aria-hidden="true" />
      </button>
      <a href={site.phoneHref} className={`${small} sm:hidden`} aria-label={`Call ${site.phone}`}>
        <Phone className="size-5" aria-hidden="true" />
      </a>
      <a
        href={whatsappLink("Hi Nathan Agencies! I'd like to know more about a product.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group flex h-14 items-center gap-2 rounded-full bg-whatsapp px-4 text-primary-foreground shadow-fab transition-[background-color,transform] duration-150 hover:scale-[1.03] hover:bg-whatsapp-hover"
      >
        <WhatsAppIcon className="size-6" />
        <span className="hidden text-sm font-semibold sm:inline">WhatsApp us</span>
      </a>
    </div>
  );
}
