import type { CartItem } from "@/types";

export const ERP_API_URL =
  process.env.NEXT_PUBLIC_ERP_API_URL || "http://localhost:5000/api";

const SESSION_KEY = "nathan-agencies-session";
const CUSTOMER_KEY = "nathan-agencies-customer";

export interface WebsiteCustomerSession {
  id?: string;
  name: string;
  mobile: string;
  email?: string;
  city?: string;
  address?: string;
}

export function getWebsiteSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getSavedCustomer(): WebsiteCustomerSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    return raw ? (JSON.parse(raw) as WebsiteCustomerSession) : null;
  } catch {
    return null;
  }
}

export function saveCustomerSession(customer: WebsiteCustomerSession | null) {
  if (typeof window === "undefined") return;
  if (!customer) {
    localStorage.removeItem(CUSTOMER_KEY);
    return;
  }
  localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
}

export async function syncCartToErp(
  items: CartItem[],
  customerOverride?: Partial<WebsiteCustomerSession>
) {
  if (typeof window === "undefined") return null;
  const saved = getSavedCustomer();
  const sessionId = getWebsiteSessionId();
  try {
    const res = await fetch(`${ERP_API_URL}/website/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        customerName: customerOverride?.name ?? saved?.name ?? null,
        customerMobile: customerOverride?.mobile ?? saved?.mobile ?? null,
        customerEmail: customerOverride?.email ?? saved?.email ?? null,
        items,
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchErpCatalog() {
  try {
    const res = await fetch(`${ERP_API_URL}/website/catalog`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as Array<{
      id: string;
      code: string;
      name: string;
      brand?: string;
      sellingPrice: number | string;
      mrp: number | string;
      stock: number;
    }>;
  } catch {
    return [];
  }
}
