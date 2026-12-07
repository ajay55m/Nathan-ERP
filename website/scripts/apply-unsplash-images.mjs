/**
 * Assigns Unsplash photos to products, categories and hero banners.
 *
 *   node scripts/apply-unsplash-images.mjs
 *
 * Every photo below was checked by hand (photos showing a different brand's
 * logo were left out) and is free to use under the
 * Unsplash License (https://unsplash.com/license). The photos are generic
 * category shots, not exact product models; replace them with real product
 * photos before going live.
 *
 * Writes:
 *  - src/data/products.json    -> `images` (3 per product)
 *  - src/data/categories.json  -> `photo`
 *  - src/data/banners.json     -> `image`
 *  - src/data/photo-credits.json (photo URL -> Unsplash page)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = (f) => join(root, "src/data", f);

/** key -> [images.unsplash.com photo id, unsplash.com page id] */
const photos = {
  tvLiving: ["photo-1730909352933-614f1673ac21", "zSAZG5uQGvk"],
  tvBrick: ["photo-1619233543829-665423afedc3", "aIVayOQj5_M"],
  store: ["photo-1641440615796-5302077ce9fe", "orPm40atT7s"],
  acBuilding: ["photo-1575806980027-9e8310a6e4ab", "_MoKCEyU4YE"],
  acRow: ["photo-1568634697393-0165d25e7acb", "JUAVCUMY008"],
  fridgeSideBySide: ["photo-1544928879-7342a2f3ce42", "VXpecFNeSzc"],
  fridgeSteel: ["photo-1646592491767-eed3c7a85eb8", "8t0BawSjPYE"],
  kitchenRange: ["photo-1770063817031-f3b98dff347f", "j1XuL3mwi8U"],
  fridgeOpen: ["photo-1710947949965-8150d227d337", "3A0qRjOesX4"],
  kitchenBlue: ["photo-1756906838783-af20777a584c", "rGZefXGF8LU"],
  washFront: ["photo-1604335399105-a0c585fd81a1", "nUL_PP69IPA"],
  washGreen: ["photo-1752805869096-9b149e6effa1", "GzLxFhvgzkw"],
  washRow: ["photo-1604335398980-ededcadcc37d", "f4jsI88K7ds"],
  washRow2: ["photo-1604335398549-1b80aadd00a8", "k9jqNlTMT8I"],
  washRoom: ["photo-1621578216288-7ba7b7a5ff04", "sxHIQao-icw"],
  fanWhite3: ["photo-1576503963299-fcd31822b523", "XNETub7tjkE"],
  fanWhiteClose: ["photo-1581153691064-8d0ec09725b9", "sb4rQZQgNN4"],
  fanClassic: ["photo-1609519479841-5fd3b2884e17", "Ww9nZ1MGQLY"],
  fanWood: ["photo-1555470100-1728256970aa", "CN2h4eUbFGw"],
  fanLight: ["photo-1646840299746-0be3a2604eb0", "TYA-C9cE8Vw"],
  fanMotion: ["photo-1611187400381-967bbaa39c49", "ho3LJqqq0xI"],
  fanPedestal: ["photo-1620348578890-740dd10e1fe5", "vJw3h71d38o"],
  airFryer: ["photo-1695089028114-ce28248f0ab9", "tdUOpMLDPGo"],
  kettleGlass: ["photo-1643114786355-ff9e52736eab", "pVD5AIpHNhU"],
  kitchenBlender: ["photo-1654064754916-e3edeb09c042", "O78kGuS079Y"],
  kettleRed: ["photo-1641906509242-8620e2b13d38", "6YpI5Hf5siI"],
  bulbLed: ["photo-1674659719067-8735479ba10c", "iEDKPLfJrEo"],
  bulbWarm: ["photo-1481127303226-3f47f8af862d", "84R-KXB0nwY"],
  bulbGlow: ["photo-1505405087174-c4c99459718b", "Z895fnYRbog"],
  bulbFilament: ["photo-1560746061-ff2723e4a985", "sMe_7qYAAoY"],
  switchDouble: ["photo-1698768144235-b5dbe3043bb2", "9BEVufrkTi0"],
  switchWhite: ["photo-1621581667749-6f2e075232cd", "beLgY-HY2Pw"],
  switchLight: ["photo-1520601212700-3a8ae628fab0", "BjZT73Qq7_k"],
  mcbPanel: ["photo-1635335874521-7987db781153", "47jO5Y8nsYo"],
};

const url = (key) => `https://images.unsplash.com/${photos[key][0]}`;

/** product id -> 3 photo keys (first one is the main image) */
const productPhotos = {
  p001: ["tvLiving", "tvBrick", "store"],
  p002: ["tvBrick", "tvLiving", "store"],
  p003: ["tvLiving", "store", "tvBrick"],
  p004: ["tvBrick", "store", "tvLiving"],
  p005: ["acBuilding", "acRow", "store"],
  p006: ["acRow", "acBuilding", "store"],
  p007: ["acBuilding", "store", "acRow"],
  p008: ["acRow", "store", "acBuilding"],
  p009: ["fridgeSteel", "fridgeOpen", "kitchenRange"],
  p010: ["fridgeSideBySide", "fridgeOpen", "fridgeSteel"],
  p011: ["kitchenRange", "fridgeOpen", "fridgeSteel"],
  p012: ["fridgeOpen", "fridgeSteel", "kitchenRange"],
  p013: ["fridgeSteel", "fridgeSideBySide", "fridgeOpen"],
  p014: ["washFront", "washRow", "washGreen"],
  p015: ["washRow", "washFront", "washRow2"],
  p016: ["washGreen", "washRoom", "washFront"],
  p017: ["washRow2", "washFront", "washRoom"],
  p018: ["fanWhite3", "fanWhiteClose", "fanMotion"],
  p019: ["fanWhiteClose", "fanWhite3", "fanLight"],
  p020: ["fanClassic", "fanWood", "fanMotion"],
  p021: ["fanLight", "fanWhite3", "fanWhiteClose"],
  p022: ["fanPedestal", "fanMotion", "fanWhite3"],
  p023: ["kitchenBlender", "kitchenBlue", "kettleGlass"],
  p024: ["airFryer", "kitchenBlender", "kitchenBlue"],
  p025: ["kitchenBlender", "airFryer", "kitchenRange"],
  p026: ["kitchenRange", "kitchenBlue", "kitchenBlender"],
  p027: ["kitchenBlue", "kitchenRange", "kitchenBlender"],
  p028: ["kettleGlass", "kettleRed", "kitchenBlender"],
  p029: ["bulbLed", "bulbGlow", "bulbWarm"],
  p030: ["bulbGlow", "bulbLed", "bulbFilament"],
  p031: ["bulbWarm", "bulbLed", "bulbGlow"],
  p032: ["bulbFilament", "bulbLed", "bulbWarm"],
  p033: ["bulbGlow", "bulbWarm", "bulbLed"],
  p034: ["mcbPanel", "switchWhite", "switchDouble"],
  p035: ["mcbPanel", "switchDouble", "switchLight"],
  p036: ["mcbPanel", "switchLight", "switchWhite"],
  p037: ["switchDouble", "switchWhite", "switchLight"],
  p038: ["mcbPanel", "switchDouble", "switchWhite"],
};

const categoryPhoto = {
  tvs: "tvLiving",
  "air-conditioners": "acBuilding",
  refrigerators: "fridgeSteel",
  "washing-machines": "washFront",
  fans: "fanWhite3",
  "kitchen-appliances": "airFryer",
  lights: "bulbLed",
  "switches-wires": "switchDouble",
};

const bannerPhoto = { b1: "acBuilding", b2: "tvLiving", b3: "fanWhite3", b4: "mcbPanel" };

/* ---------- apply ---------- */
const read = (f) => JSON.parse(readFileSync(dataPath(f), "utf8"));
const write = (f, v) => writeFileSync(dataPath(f), JSON.stringify(v, null, 2) + "\n");

const products = read("products.json");
for (const p of products) {
  const keys = productPhotos[p.id];
  if (!keys) throw new Error(`No photos mapped for ${p.id}`);
  p.images = keys.map(url);
}
write("products.json", products);

const categories = read("categories.json");
for (const c of categories) c.photo = url(categoryPhoto[c.slug]);
write("categories.json", categories);

const banners = read("banners.json");
for (const b of banners) b.image = url(bannerPhoto[b.id]);
write("banners.json", banners);

write(
  "photo-credits.json",
  Object.fromEntries(
    Object.keys(photos).map((k) => [url(k), `https://unsplash.com/photos/${photos[k][1]}`]),
  ),
);

console.log(`Applied Unsplash photos to ${products.length} products, ${categories.length} categories, ${banners.length} banners.`);
