/**
 * Central store details. Update phone numbers, email and map link here –
 * every page (header, footer, contact, WhatsApp buttons) reads from this file.
 */
export const site = {
  name: "Nathan Agencies",
  tagline: "Electricals & Home Appliances",
  description:
    "Authorised dealer of TVs, ACs, refrigerators, washing machines, fans, lights, switches & wires in Thuckalay, Kanyakumari. Retail & wholesale supply.",
  address: {
    line1: "Near Head Post Office",
    line2: "Main Road, Thuckalay",
    district: "Kanyakumari District",
    state: "Tamil Nadu",
    pincode: "629175",
  },
  // Placeholder numbers – replace with the store's real numbers before going live.
  phone: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappNumber: "919876543210",
  email: "sales@nathanagencies.in",
  gstin: "33ABCDE1234F1Z5",
  timings: [
    { days: "Monday – Saturday", hours: "9:00 AM – 9:00 PM" },
    { days: "Sunday", hours: "10:00 AM – 1:30 PM" },
  ],
  mapQuery: "Head Post Office, Thuckalay, Tamil Nadu 629175",
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
  freeDeliveryRadiusKm: 15,
  freeDeliveryMin: 999,
} as const;

export const fullAddress = `${site.address.line1}, ${site.address.line2}, ${site.address.district}, ${site.address.state} – ${site.address.pincode}`;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
  site.mapQuery,
)}&z=16&output=embed`;

export const mapDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  site.mapQuery,
)}`;
