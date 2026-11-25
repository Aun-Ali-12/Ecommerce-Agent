import { fetchAll, sleep } from "./Products.js";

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
const withoutCat = allProducts.filter((p) => !categoryMap.has(p.handle));
