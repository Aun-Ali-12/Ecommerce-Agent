// //Base url:
// const baseUrl = "https://bustangi.pk/";
// const TTL = 15 * 60 * 1000;

import { Url } from "node:url";
import { json } from "zod";
import { da } from "zod/locales";

// //Collection handles
// const collections = [
//   "casual-khussa",
//   "fancy-khussa",
//   "loafers",
//   "kohlapuris",
//   "abayas",
// ];

// type Item = {
//   handle: string;
//   title: string;
//   price: number;
//   comparePrice: number | null;
//   categories: string[];
//   sizes: { size: string; available: boolean }[];
//   available: boolean;
//   image: string | null;
//   url: string;
// };

// let cache: { at: number; items: Item[] } | null = null;

// async function fetchProducts(path: string): Promise<any[]> {
//   const out: any[] = [];
//   for (let page = 1; ; page++) {
//     //url to fetch
//     const url = `${baseUrl}${path}?limit=250&page=${page}`;

//     //fetch response
//     const res = await fetch(url, {
//       headers: { "User-Agent": "Mozilla/5.0 (practice project)" },
//     });

//     //first get text
//     const text = await res.text();
//     if (!res.ok || !text.trim()) {
//       console.warn(
//         `Skip: ${url} | status ${res.status} | body length ${text.length}`,
//       );
//       break;
//     }

//     let data: any;
//     try {
//       data = JSON.parse(text);
//     } catch {
//       console.warn(
//         `JSON nahi hai: ${url} | shuru ka text: ${text.slice(0, 80)}`,
//       );
//       break;
//     }

//     if (!data.products?.length) break;
//     out.push(...data.products);
//     await new Promise((r) => setTimeout(r, 500));
//   }
//   return out;
// }

// export async function getCatalog(): Promise<Item[]> {
//    if (cache && Date.now() - cache.at < TTL) return cache.items;

//   const allProducts = await fetchProducts("/products.json");

//   //categories
//   const cats = new Map<string, string[]>();

//   //Extract out category collections of product
//   for (const c of collections) {
//     for (const p of await fetchProducts(`/collections/${c}/product.json`)) {
//       cats.set(p.handle, [...(cats.get(p.handle) ?? []), c]);
//     }
//   }
//   const items: Item[] = allProducts.map((p) => ({
//     handle: p.handle,
//     title: p.title,
//     price: Math.min(...p.variants.map((v: any) => Number(v.price))),
//     categories: cats.get(p.handle) ?? [],
//     comparePrice: Number(p.variants[0]?.compare_at_price) || null,
//     sizes: p.variants.map((v: any) => ({
//       size: v.option2 ?? v.option1,
//       available: v.available,
//     })),
//     available: p.variants.some((v: any) => v.available),
//     image: p.images[0]?.src ?? null,
//     url: `${baseUrl}/products/${p.handle}`,
//   }));
//   cache = { at: Date.now(), items };
//   return items;
// }

type Variant = {
  option1: string | null;
  option2: string | null;
  price: string;
  compare_at_price: string | null;
  available: boolean;
};

type Product = {
  id: number;
  title: string;
  handle: string;
  variants: Variant[];
  images: { src: string }[];
};

type ProductResponse = {
  products: Product[];
};

type Item = {
  handle: string;
  title: string;
  price: number;
  compare_at_price: number | null;
  sizes: { size: boolean | null; available: boolean }[];
  available: boolean;
  image: string | null;
  url: string;
};

const BaseUrl = "https://bustangi.pk";
const LIMIT = 50;

//Fetches Pages
async function fetchPage(path: string, page: number): Promise<Product[]> {
  const url = `${BaseUrl}${path}?limit=${LIMIT}&page=${page}`;
  const res = await fetch(url);
  console.log(res.status);
  const text = await res.text();

  if (!res.ok || !text.trim()) {
    console.log("[fetchPage] SKIP: Body or Status is not valid");
    return [];
  }

  let data: ProductResponse;

  try {
    data = JSON.parse(text) as ProductResponse;
  } catch (err) {
    console.log(
      "  [fetchPage] SKIP: JSON nahi hai. Shuru ka text:",
      text.slice(0, 80),
    );
    return [];
  }

  const products = data.products ?? [];
  console.log(`  [fetchPage] is page pe products: ${products.length}`);
  return products;
}
await fetchPage("/products.json", 1);
