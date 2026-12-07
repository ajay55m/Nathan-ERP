/**
 * Generates SVG placeholder images for categories and products.
 *
 *   node scripts/generate-placeholders.mjs
 *
 * - public/images/categories/<slug>.svg      (transparent illustration)
 * - public/images/products/<slug>-<1..3>.svg  (3 gallery views per product)
 *
 * The site now uses Unsplash photos (see apply-unsplash-images.mjs). These SVGs
 * are kept as offline fallbacks and for the small category icons in menus.
 * Pass --use-placeholders to point products.json back at the SVGs.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const productsPath = join(root, "src/data/products.json");
const categoriesPath = join(root, "src/data/categories.json");

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- Illustrations (400 x 400 space) ---------- */

const draw = {
  tvs: (c, id) => `
    <defs>
      <linearGradient id="scr${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c}"/>
        <stop offset="0.55" stop-color="#0f1b3d"/>
        <stop offset="1" stop-color="#020617"/>
      </linearGradient>
    </defs>
    <rect x="34" y="86" width="332" height="200" rx="12" fill="#0b1020"/>
    <rect x="44" y="96" width="312" height="180" rx="5" fill="url(#scr${id})"/>
    <path d="M44 96 L210 96 L120 276 L44 276 Z" fill="#ffffff" opacity="0.06"/>
    <circle cx="290" cy="150" r="40" fill="#f97316" opacity="0.55"/>
    <circle cx="250" cy="200" r="60" fill="#38bdf8" opacity="0.25"/>
    <rect x="186" y="286" width="28" height="22" fill="#1f2937"/>
    <rect x="132" y="306" width="136" height="10" rx="5" fill="#374151"/>`,

  "air-conditioners": (c) => `
    <rect x="34" y="128" width="332" height="112" rx="26" fill="#ffffff" stroke="#d6dce6" stroke-width="3"/>
    <rect x="34" y="128" width="332" height="40" rx="20" fill="#f4f6fa"/>
    <rect x="62" y="212" width="276" height="12" rx="6" fill="#dfe5ee"/>
    <circle cx="326" cy="160" r="6" fill="${c}"/>
    <rect x="290" y="155" width="24" height="10" rx="3" fill="#0f172a" opacity="0.8"/>
    <g fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity="0.55">
      <path d="M110 262 q20 24 0 48 q-20 24 0 48"/>
      <path d="M200 262 q20 24 0 48 q-20 24 0 48"/>
      <path d="M290 262 q20 24 0 48 q-20 24 0 48"/>
    </g>`,

  refrigerators: (c, id) => `
    <defs>
      <linearGradient id="steel${id}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#e9edf3"/>
        <stop offset="0.5" stop-color="#f8fafc"/>
        <stop offset="1" stop-color="#cdd5e0"/>
      </linearGradient>
    </defs>
    <rect x="116" y="30" width="168" height="336" rx="18" fill="url(#steel${id})" stroke="#b8c2d0" stroke-width="3"/>
    <line x1="116" y1="138" x2="284" y2="138" stroke="#b8c2d0" stroke-width="3"/>
    <rect x="258" y="62" width="9" height="56" rx="4.5" fill="#94a3b8"/>
    <rect x="258" y="160" width="9" height="96" rx="4.5" fill="#94a3b8"/>
    <rect x="140" y="160" width="40" height="22" rx="4" fill="#0f172a" opacity="0.85"/>
    <circle cx="150" cy="171" r="3" fill="${c}"/>
    <rect x="132" y="350" width="22" height="10" rx="3" fill="#94a3b8"/>
    <rect x="246" y="350" width="22" height="10" rx="3" fill="#94a3b8"/>`,

  "washing-machines": (c, id) => `
    <defs>
      <radialGradient id="water${id}" cx="0.4" cy="0.35" r="0.8">
        <stop offset="0" stop-color="#e0f2fe"/>
        <stop offset="1" stop-color="${c}" stop-opacity="0.75"/>
      </radialGradient>
    </defs>
    <rect x="86" y="46" width="228" height="304" rx="20" fill="#ffffff" stroke="#d6dce6" stroke-width="3"/>
    <rect x="86" y="46" width="228" height="54" rx="20" fill="#f1f5f9"/>
    <rect x="108" y="62" width="70" height="22" rx="5" fill="#0f172a" opacity="0.85"/>
    <circle cx="276" cy="73" r="14" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
    <circle cx="200" cy="222" r="86" fill="#e2e8f0" stroke="#9aa7b8" stroke-width="10"/>
    <circle cx="200" cy="222" r="64" fill="url(#water${id})"/>
    <path d="M150 196 q24 -22 48 -14" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>`,

  fans: (c) => `
    <rect x="195" y="20" width="10" height="120" rx="4" fill="#64748b"/>
    <rect x="182" y="20" width="36" height="12" rx="6" fill="#475569"/>
    <g fill="${c}" opacity="0.92">
      <ellipse cx="200" cy="262" rx="24" ry="88" transform="rotate(0 200 172)"/>
      <ellipse cx="200" cy="262" rx="24" ry="88" transform="rotate(120 200 172)"/>
      <ellipse cx="200" cy="262" rx="24" ry="88" transform="rotate(240 200 172)"/>
    </g>
    <circle cx="200" cy="172" r="34" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
    <circle cx="200" cy="172" r="12" fill="#94a3b8"/>`,

  "kitchen-appliances": (c) => `
    <path d="M150 74 h100 l-10 168 h-80 z" fill="${c}" opacity="0.18" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="142" y="58" width="116" height="20" rx="8" fill="#334155"/>
    <path d="M250 110 q36 6 30 60 q-4 34 -36 40" fill="none" stroke="#334155" stroke-width="9" stroke-linecap="round"/>
    <path d="M176 210 l24 -14 l24 14" stroke="#64748b" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M122 246 h156 l14 98 a10 10 0 0 1 -10 12 h-164 a10 10 0 0 1 -10 -12 z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="200" cy="300" r="18" fill="#e2e8f0" stroke="${c}" stroke-width="5"/>
    <rect x="197" y="284" width="6" height="14" rx="3" fill="${c}"/>`,

  lights: (c, id) => `
    <defs>
      <radialGradient id="glow${id}" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stop-color="#fffbea"/>
        <stop offset="0.7" stop-color="#fde68a"/>
        <stop offset="1" stop-color="#fbbf24"/>
      </radialGradient>
    </defs>
    <circle cx="200" cy="160" r="140" fill="#fde68a" opacity="0.25"/>
    <circle cx="200" cy="160" r="92" fill="url(#glow${id})"/>
    <path d="M150 226 q50 34 100 0 l-8 44 h-84 z" fill="#fef3c7"/>
    <rect x="158" y="268" width="84" height="56" rx="8" fill="#cbd5e1"/>
    <g stroke="#94a3b8" stroke-width="5"><line x1="158" y1="284" x2="242" y2="284"/><line x1="158" y1="300" x2="242" y2="300"/></g>
    <path d="M176 324 h48 l-10 20 h-28 z" fill="#64748b"/>
    <rect x="186" y="70" width="28" height="6" rx="3" fill="${c}" opacity="0.5"/>`,

  "switches-wires": (c) => `
    <rect x="46" y="70" width="180" height="180" rx="18" fill="#ffffff" stroke="#d6dce6" stroke-width="3"/>
    <rect x="70" y="96" width="60" height="128" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="142" y="96" width="60" height="128" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="84" y="112" width="32" height="44" rx="5" fill="#e2e8f0"/>
    <rect x="156" y="164" width="32" height="44" rx="5" fill="#e2e8f0"/>
    <circle cx="100" cy="200" r="4" fill="#ef4444"/>
    <g fill="none" stroke="${c}" stroke-linecap="round">
      <circle cx="284" cy="270" r="84" stroke-width="16"/>
      <circle cx="284" cy="270" r="60" stroke-width="16" opacity="0.85"/>
      <circle cx="284" cy="270" r="36" stroke-width="16" opacity="0.7"/>
      <path d="M368 270 q20 60 -40 96" stroke-width="10"/>
    </g>
    <circle cx="284" cy="270" r="18" fill="#f8fafc"/>`,
};

/* ---------- Composition ---------- */

function productSvg(p, view) {
  const id = `${p.id}v${view}`;
  const art = draw[p.category](p.color, id);
  const transforms = {
    1: "translate(0 0)",
    2: "translate(200 205) rotate(-6) scale(0.82) translate(-200 -200)",
    3: "translate(200 200) scale(1.45) translate(-170 -190)",
  };
  const bg = {
    1: ["#f8fafc", `${p.color}14`],
    2: ["#ffffff", "#eef2f7"],
    3: [`${p.color}10`, "#f8fafc"],
  }[view];
  const label =
    view === 3
      ? `<rect x="20" y="20" rx="14" width="${Math.max(80, p.brand.length * 12 + 36)}" height="34" fill="#ffffff" stroke="#e2e8f0"/>
         <text x="38" y="43" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="${p.color}">${escape(p.brand.toUpperCase())}</text>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">
  <defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg[0]}"/>
      <stop offset="1" stop-color="${bg[1]}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#bg${id})"/>
  ${view === 2 ? `<circle cx="310" cy="90" r="70" fill="${p.color}" opacity="0.06"/>` : ""}
  <ellipse cx="200" cy="372" rx="130" ry="10" fill="#0f172a" opacity="0.06"/>
  <g transform="${transforms[view]}">${art}</g>
  ${label}
  <text x="380" y="388" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#94a3b8">${escape(p.brand)} · demo image</text>
</svg>
`;
}

function categorySvg(slug) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  ${draw[slug]("#1e4fbf", `cat-${slug}`)}
</svg>
`;
}

/* ---------- Write files ---------- */

const products = JSON.parse(readFileSync(productsPath, "utf8"));
const categories = JSON.parse(readFileSync(categoriesPath, "utf8"));

const productDir = join(root, "public/images/products");
const categoryDir = join(root, "public/images/categories");
mkdirSync(productDir, { recursive: true });
mkdirSync(categoryDir, { recursive: true });

for (const c of categories) {
  writeFileSync(join(categoryDir, `${c.slug}.svg`), categorySvg(c.slug));
}

for (const p of products) {
  p.images = [1, 2, 3].map((v) => {
    writeFileSync(join(productDir, `${p.slug}-${v}.svg`), productSvg(p, v));
    return `/images/products/${p.slug}-${v}.svg`;
  });
}

writeFileSync(productsPath, JSON.stringify(products, null, 2) + "\n");
console.log(
  `Generated ${categories.length} category and ${products.length * 3} product images.`,
);
