/**
 * Pincode serviceability — local rules until a courier API is connected.
 * 6291xx–6293xx cover Thuckalay and nearby towns in Kanyakumari district.
 */
export type DeliveryCheck =
  | { status: "invalid"; message: string }
  | { status: "local"; message: string; detail: string }
  | { status: "regional"; message: string; detail: string }
  | { status: "unserviceable"; message: string };

export function checkPincode(pin: string): DeliveryCheck {
  if (!/^\d{6}$/.test(pin)) {
    return { status: "invalid", message: "Enter a valid 6-digit pincode" };
  }
  if (/^629[1-3]\d{2}$/.test(pin)) {
    return {
      status: "local",
      message: "Free delivery by tomorrow",
      detail: "Installation and demo by our own team",
    };
  }
  if (pin.startsWith("6")) {
    return {
      status: "regional",
      message: "Delivery in 2–4 days",
      detail: "Shipping charges shown at checkout",
    };
  }
  return {
    status: "unserviceable",
    message: "We deliver across Tamil Nadu and Kerala border areas only",
  };
}
