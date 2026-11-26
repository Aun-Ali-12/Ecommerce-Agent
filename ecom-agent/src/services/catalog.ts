import { fetchAll, sleep } from "./Products.js";
import type { Variant, Product } from "./Products.js";

const BASE = "https://bustangi.pk";
const TTL = 15 * 60 * 1000;

//Collections
const COLLECTIONS: Record<string, string> = {
  "casual-khussa": "casual khussa",
  "fancy-khussa": "fancy khussa",
  "backless-khussa": "fancy khussa",
  "bow-khussa": "fancy khussa",
  "statement-khussa": "fancy khussa",
  "women-khussa": "khussa",
  loafers: "loafers",
  mules: "mules",
  sliders: "sliders",
  pumps: "pumps",
  sneakers: "sneakers",
  kolhapuris: "kolhapuri",
  abayas: "abaya",
  "womens-nightwear": "clothing",
  unisex: "fragrance",
  women: "fragrance",
  men: "fragrance",
  "women-hijab": "women-hijab",
};

export type Item = {
  handle: string;
  title: string;
  price: number;
  comparePrice: number | null;
  categories: string[];
  sizes: { size: string | null; color: string | null; available: boolean }[];
  available: boolean;
  image: string | null;
  url: string;
};

function splitOptions(v: Variant): {
  size: string | null;
  color: string | null;
} {
  const values = [v.option1, v.option2, v.option3].filter(
    (x): x is string => !!x && x !== "Default Title",
  );
  const size = values.find((x) => /\d/.test(x)) ?? null;
  const color = values.find((x) => x !== size) ?? null;
  return { size, color };
}

export function toItem(p: Product, categoryMap: Map<string, string[]>): Item {
  const prices = p.variants.map((v) => Number(v.price));
  return {
    handle: p.handle,
    title: p.title,
    price: Math.min(...prices),
    comparePrice: Number(p.variants[0]?.compare_at_price) || null,
    categories: categoryMap.get(p.handle) ?? [],
    // sizes: p.variants.map((v) => {
    //   const sizeIsFirst = looksLikeSize(v.option1);
    //   return {
    //     size: sizeIsFirst ? v.option1 : v.option2,
    //     color: sizeIsFirst ? v.option1 : v.option2,
    //     available: v.available,
    //   };
    // }),
    sizes: p.variants.map((v) => ({
      ...splitOptions(v),
      available: v.available,
    })),
    available: p.variants.some((v) => v.available),
    image: p.images[0]?.src ?? null,
    url: `${BASE}/products/${p.handle}`,
  };
}

//cache
let cache: { at: number; items: Item[] } | null = null;

export async function getCatalog() {
  //time is not exceeded
  if (cache && Date.now() - cache.at < TTL) {
    return cache.items;
  }

  const allProducts = await fetchAll("/products.json");

  const categoryMap = new Map<string, string[]>();

  for (const [collectionHandle, label] of Object.entries(COLLECTIONS)) {
    const products = await fetchAll(
      `/collections/${collectionHandle}/products.json`,
    );

    for (const p of products) {
      const existing = categoryMap.get(p.handle) ?? [];
      if (!existing.includes(label)) {
        categoryMap.set(p.handle, [...existing, label]);
      }
    }
    await sleep(500);
  }
  const items = allProducts.map((p) => toItem(p, categoryMap));
  cache = { at: Date.now(), items };

  return items;
}

console.time("First call");
const item = await getCatalog();
console.timeEnd("First call");

console.time("doosri call");
await getCatalog();
console.timeEnd("doosri call");

console.log("Item Length", item.length);
console.log(
  "Bina category:",
  item.filter((i) => i.categories.length === 0).length,
);
console.log("Pehla item:", JSON.stringify(item[0], null, 2));
