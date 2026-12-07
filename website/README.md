# Nathan Agencies – E-commerce UI Demo

A storefront demo for Nathan Agencies, an electrical and home appliance dealer in Thuckalay, Kanyakumari. It sells to retail customers and supplies other shops (dealers). There is no backend yet: all data comes from local JSON files.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · lucide-react · Zustand (cart saved in localStorage)

## Run locally

Requires **Node.js 20.9+** (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

Production check:

```bash
npm run build && npm start
npm run lint
```

## Deploy to Vercel

**Option A: Git (recommended)**
1. Push this folder to a GitHub, GitLab or Bitbucket repository.
2. Go to https://vercel.com/new and import the repository.
3. Vercel detects Next.js automatically. Keep the default settings and click **Deploy**.
4. Optional: in *Settings → Environment Variables*, set `NEXT_PUBLIC_SITE_URL` (for example `https://nathanagencies.in`) once you add a custom domain.

**Option B: CLI**
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

## Product photos (Unsplash)

Product, category and banner images are hand-picked, free photos from [Unsplash](https://unsplash.com/license). They are loaded from `images.unsplash.com` and resized by Unsplash's CDN through a custom loader (`src/lib/image-loader.ts`), so they don't count against Vercel's image-optimisation quota.

- The photos are **illustrative category shots, not the exact models**. Product pages say so under the gallery, and the footer credits Unsplash.
- `scripts/apply-unsplash-images.mjs` controls which photo goes on which product. Edit its mapping and run `node scripts/apply-unsplash-images.mjs`.
- `src/data/photo-credits.json` maps each image URL to its Unsplash page.
- Offline fallback: `node scripts/generate-placeholders.mjs --use-placeholders` switches back to the generated SVG drawings.

## Chat assistant

The floating chat button (above WhatsApp) opens **Nathan Assistant**, a rule-based demo that runs entirely in the browser, with no API key or backend. Its logic is in `src/lib/chatbot.ts`. It handles:

- **Product search:** by category, brand, budget and keywords, e.g. "best AC under 40000", "BLDC fans", "LG fridge", "mixer grinder under 3k". Results show as product cards with an **Add** button.
- **Store questions:** timings, location, delivery, installation, EMI and payments, warranty, exchange, order status, dealer pricing, and what's in the cart.
- **Hand-off:** questions it can't answer go to WhatsApp or a phone call.

To use a real AI model later, replace `getBotReply()` with a call to a Next.js route handler (`app/api/chat/route.ts`) that calls an LLM API with the product catalogue as context.

## Project structure

```
src/
  app/                 Routes (home, products, category/[slug], product/[slug], cart,
                       checkout, dealer, about, contact, login)
  components/
    ui/                shadcn/ui primitives
    layout/            Header, SearchBar, MobileNav, CartLink, Footer, WhatsAppFloat
    product/           ProductCard, PriceTag, RatingStars, ProductGallery, ProductListing,
                       FilterPanel, PurchasePanel, AddToCartButton
    category/          CategoryCard
    home/              HeroCarousel, BrandStrip, WhyChooseUs, CustomerReviews, StoreLocation
    cart/              OrderSummary
    chat/              ChatWidget (assistant UI)
    shared/            Logo, SectionHeading, PageHeader/Breadcrumbs, FormField, MapEmbed, QuantitySelector
  data/                products.json (38), categories.json, brands.json, reviews.json, banners.json
  lib/                 site.ts (store details), data.ts (queries), format.ts (₹ formatting, EMI),
                       chatbot.ts (assistant logic), image-loader.ts (Unsplash CDN resizing)
  store/               cart-store.ts (Zustand + localStorage)
scripts/
  apply-unsplash-images.mjs   Assigns Unsplash photos to products, categories and banners
  generate-placeholders.mjs   SVG fallback images and category icons
```

## Before going live

- **Store details:** in `src/lib/site.ts`, replace the placeholder phone and WhatsApp numbers, email, GSTIN, timings and social links.
- **Map:** set `mapQuery` in `site.ts` to the exact store pin.
- **Product photos:** the Unsplash photos are generic. For the real models, put your own photos in `public/images/products/` and update each product's `images` array in `src/data/products.json`.
- **Copy:** the reviews, offers and About-page story are sample content. Replace them with real content.
- **Brand logos:** the brand strip uses styled text. Use official logo files only with the brands' permission.
- **Backend:** checkout, dealer enquiry, contact and login are UI only. Connect them to an API, a form service or WhatsApp Business.
