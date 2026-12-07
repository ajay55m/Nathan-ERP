/**
 * Rule-based shopping assistant (runs fully in the browser, no API key).
 * It understands store FAQs and searches the catalogue by category, brand
 * and budget. Swap `getBotReply` for an API call to plug in a real LLM later.
 */
import { brands, categories, products } from "@/lib/data";
import { discountPercent, EMI_MIN_PRICE, EMI_MONTHS, formatINR } from "@/lib/format";
import { fullAddress, site } from "@/lib/site";
import type { CartItem, CategorySlug, Product } from "@/types";

export interface BotLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface BotReply {
  text: string;
  products?: Product[];
  links?: BotLink[];
  quickReplies?: string[];
}

export const starterQuickReplies = [
  "Best AC under ₹40,000",
  "BLDC fans",
  "Store timings",
  "Do you offer EMI?",
  "Dealer pricing",
];

const has = (text: string, words: string[]) =>
  words.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`, "i").test(text));

const categoryKeywords: [CategorySlug, string[]][] = [
  ["tvs", ["tv", "tvs", "television", "smart tv", "led tv", "oled", "qled"]],
  ["air-conditioners", ["ac", "acs", "air conditioner", "air conditioners", "aircon", "split ac", "inverter ac"]],
  ["refrigerators", ["fridge", "fridges", "refrigerator", "refrigerators", "freezer"]],
  ["washing-machines", ["washing machine", "washing machines", "washer", "washing", "laundry", "front load", "top load"]],
  ["fans", ["fan", "fans", "bldc", "ceiling fan", "pedestal fan", "table fan"]],
  ["kitchen-appliances", ["mixer", "grinder", "mixie", "air fryer", "airfryer", "kettle", "induction", "otg", "oven", "kitchen"]],
  ["lights", ["light", "lights", "bulb", "bulbs", "batten", "tube light", "tubelight", "lamp", "panel light", "led bulb"]],
  ["switches-wires", ["switch", "switches", "wire", "wires", "cable", "cables", "mcb", "socket", "modular"]],
];

function detectCategory(text: string): CategorySlug | undefined {
  // "led tv" should map to TVs, not lights – check TVs first (array order).
  for (const [slug, words] of categoryKeywords) if (has(text, words)) return slug;
  return undefined;
}

function detectBrand(text: string) {
  return brands.find((b) => has(text, [b.name.toLowerCase(), b.slug]))?.name;
}

function parseBudget(text: string) {
  const m = text
    .toLowerCase()
    .replace(/,/g, "")
    .match(/(under|below|less than|within|upto|up to|max|budget|around|<)\s*(rs\.?|₹|inr)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|lakh|l)?/);
  if (!m) return undefined;
  let value = parseFloat(m[3]);
  if (m[4] === "k" || m[4] === "thousand") value *= 1000;
  if (m[4] === "lakh" || m[4] === "l") value *= 100000;
  return value;
}

const stopWords = new Set(
  "show me the a an for with and or under below less than within upto up to max budget around price prices best top good recommend suggest cheap cheapest lowest affordable offer offers deal deals discount sale want need looking buy any some please have you do what which rs inr thousand lakh".split(" "),
);

/** Keep the products that match the most extra words (e.g. "bldc", "front load", "mixer"). */
function refineByKeywords(text: string, list: Product[]) {
  const terms = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w) && !/^\d/.test(w))
    .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
  if (!terms.length) return list;
  const scored = list.map((p) => {
    const hay = `${p.name} ${p.highlights.join(" ")} ${p.tags.join(" ")}`.toLowerCase();
    return { p, score: terms.filter((t) => hay.includes(t)).length };
  });
  const best = Math.max(...scored.map((s) => s.score));
  return best > 0 ? scored.filter((s) => s.score === best).map((s) => s.p) : list;
}

function sortFor(text: string, list: Product[]) {
  const out = [...list];
  if (has(text, ["cheap", "cheapest", "budget", "low price", "lowest", "affordable"]))
    return out.sort((a, b) => a.price - b.price);
  if (has(text, ["best", "top", "top rated", "good", "recommend", "suggest"]))
    return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  if (has(text, ["offer", "offers", "deal", "deals", "discount", "sale"]))
    return out.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp));
  return out.sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.reviewCount - a.reviewCount);
}

const whatsappLinkFor = (msg: string): BotLink => ({
  label: "Chat on WhatsApp",
  href: `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(msg)}`,
  external: true,
});

export function getBotReply(input: string, cart: CartItem[] = []): BotReply {
  const text = input.toLowerCase().trim();

  /* --- Small talk --- */
  if (has(text, ["hi", "hello", "hey", "vanakkam", "namaste", "good morning", "good evening"]) && text.length < 25) {
    return {
      text: "Vanakkam! 🙏 I'm the Nathan Agencies assistant. I can help you find products, check prices, EMI, delivery and store details. What are you looking for today?",
      quickReplies: starterQuickReplies,
    };
  }
  if (has(text, ["thanks", "thank you", "thank", "ok thanks", "great"])) {
    return { text: "You're welcome! Anything else I can help you with?", quickReplies: ["Show offers", "Store location", "Talk to a person"] };
  }

  /* --- Store FAQs --- */
  if (has(text, ["delivery", "deliver", "shipping", "ship", "courier", "pincode"])) {
    return {
      text: `🚚 Free home delivery within ${site.freeDeliveryRadiusKm} km of Thuckalay on orders above ${formatINR(site.freeDeliveryMin)} – usually same or next day. We also deliver across Kanyakumari district (2–4 days). You can check your pincode on any product page.`,
      quickReplies: ["Installation", "Payment options"],
    };
  }
  if (has(text, ["timing", "timings", "time", "open", "close", "closing", "hours", "sunday", "holiday"])) {
    return {
      text: `🕘 Our store timings:\n${site.timings.map((t) => `• ${t.days}: ${t.hours}`).join("\n")}`,
      links: [{ label: "Get directions", href: "/contact" }],
      quickReplies: ["Store location", "Call the store"],
    };
  }
  if (has(text, ["where", "address", "location", "located", "map", "direction", "directions", "visit", "shop location", "store location"])) {
    return {
      text: `📍 We're at ${fullAddress}.\nLook for us right near the Head Post Office in Thuckalay.`,
      links: [{ label: "Open map & directions", href: "/contact" }],
      quickReplies: ["Store timings", "Free delivery?"],
    };
  }
  if (has(text, ["install", "installation", "demo", "fitting", "mount", "mounting"])) {
    return {
      text: "🔧 Yes! We arrange installation and demo for ACs, TVs, washing machines and fans through brand-authorised technicians. AC installation includes up to 3 m copper piping on select offers.",
      quickReplies: ["Show ACs", "Show TVs"],
    };
  }
  if (has(text, ["emi", "instalment", "installment", "loan", "finance", "no cost"])) {
    return {
      text: `💳 No Cost EMI is available on products above ${formatINR(EMI_MIN_PRICE)} for ${EMI_MONTHS} months on major credit cards. In-store finance options are also available – just ask us at the counter.`,
      quickReplies: ["Show TVs", "Show ACs", "Payment options"],
    };
  }
  if (has(text, ["payment", "pay", "cod", "cash", "upi", "gpay", "phonepe", "card", "credit card", "debit card"])) {
    return {
      text: "We accept Cash on Delivery, UPI (Google Pay, PhonePe, Paytm), and all major credit/debit cards. EMI is available on eligible products.",
      quickReplies: ["Do you offer EMI?", "Free delivery?"],
    };
  }
  if (has(text, ["warranty", "guarantee", "service", "repair", "complaint", "service center"])) {
    return {
      text: "🛡️ All products come with the official manufacturer warranty and a GST invoice. If something goes wrong, we help you register and follow up the claim with the brand service centre.",
      links: [whatsappLinkFor("Hi, I need help with a warranty / service request.")],
    };
  }
  if (has(text, ["dealer", "dealers", "wholesale", "bulk", "gst", "retailer", "shop owner", "electrician", "contractor", "b2b"])) {
    return {
      text: "🏪 We supply electrical shops, retailers and contractors at wholesale rates – wires, switches, MCBs, fans, lights and appliances – with GST billing and quick dispatch. Share your requirement and our team will send a quotation.",
      links: [{ label: "Open dealer enquiry form", href: "/dealer" }],
      quickReplies: ["Show wires", "Show switches"],
    };
  }
  if (has(text, ["exchange", "old"])) {
    return { text: "♻️ Yes, we accept exchange of old appliances at the store. The value depends on the item and condition – bring it in or send us a photo on WhatsApp.", links: [whatsappLinkFor("Hi, I'd like an exchange value for my old appliance.")] };
  }
  if (has(text, ["order status", "track", "tracking", "my order", "where is my order"])) {
    return { text: "To check an order, please share your order number with our team on WhatsApp or call the store – we'll update you right away.", links: [whatsappLinkFor("Hi, I'd like to check my order status. Order no: ")] };
  }
  if (has(text, ["call", "phone", "number", "contact", "human", "person", "agent", "talk", "whatsapp", "staff"])) {
    return {
      text: `📞 You can call us on ${site.phone} or chat with our team on WhatsApp during store hours.`,
      links: [whatsappLinkFor("Hi Nathan Agencies, I have a question."), { label: `Call ${site.phone}`, href: site.phoneHref, external: true }],
    };
  }
  if (has(text, ["cart", "basket", "my items"])) {
    if (!cart.length) return { text: "Your cart is empty right now. Tell me what you're shopping for and I'll suggest something!", quickReplies: starterQuickReplies };
    const total = cart.reduce((n, i) => n + i.price * i.quantity, 0);
    return {
      text: `🛒 You have ${cart.reduce((n, i) => n + i.quantity, 0)} item(s) worth ${formatINR(total)}:\n${cart.map((i) => `• ${i.name} × ${i.quantity}`).join("\n")}`,
      links: [{ label: "Go to cart", href: "/cart" }, { label: "Checkout", href: "/checkout" }],
    };
  }

  /* --- Product search --- */
  const category = detectCategory(text);
  const brand = detectBrand(text);
  const budget = parseBudget(text);
  const wantsOffers = has(text, ["offer", "offers", "deal", "deals", "discount", "sale"]);

  if (category || brand || budget || wantsOffers) {
    let list = products.filter(
      (p) => (!category || p.category === category) && (!brand || p.brand === brand) && (!budget || p.price <= budget),
    );
    list = sortFor(text, refineByKeywords(text, list));
    const catName = category ? categories.find((c) => c.slug === category)!.name.toLowerCase() : "products";
    const label = [brand, catName].filter(Boolean).join(" ");

    if (!list.length) {
      const fallback = products.filter((p) => (!category || p.category === category) && (!brand || p.brand === brand));
      const cheapest = fallback.sort((a, b) => a.price - b.price)[0];
      return {
        text: cheapest
          ? `I couldn't find ${label} ${budget ? `under ${formatINR(budget)}` : ""}. The most affordable option is ${formatINR(cheapest.price)}:`
          : `Sorry, we don't list ${label} online yet – but we may have it in store. Ask our team on WhatsApp!`,
        products: cheapest ? [cheapest] : undefined,
        links: [whatsappLinkFor(`Hi, I'm looking for ${label}${budget ? ` under ${formatINR(budget)}` : ""}.`)],
      };
    }

    const shown = list.slice(0, 3);
    const href = category ? `/category/${category}` : `/products?q=${encodeURIComponent(brand ?? "")}`;
    const what = `${label}${budget ? ` under ${formatINR(budget)}` : ""}`;
    return {
      text:
        shown.length === list.length
          ? `Here's what we have in ${what}:`
          : `I found ${list.length} options in ${what}. Here are the top ${shown.length}:`,
      products: shown,
      links: list.length > 3 ? [{ label: `See all ${list.length} results`, href }] : undefined,
      quickReplies: category === "air-conditioners" || category === "tvs" ? ["Do you offer EMI?", "Installation"] : ["Free delivery?", "Talk to a person"],
    };
  }

  /* --- Fallback --- */
  return {
    text: "Sorry, I didn't quite get that 🤔. I can help with products (e.g. “LG fridge”, “fan under 3000”), prices, EMI, delivery, store timings or dealer pricing. Or you can talk to our team directly.",
    quickReplies: starterQuickReplies,
    links: [whatsappLinkFor(`Hi, I have a question: ${input}`)],
  };
}
