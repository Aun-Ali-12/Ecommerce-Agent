// //Base url:
// const baseUrl = "https://bustangi.pk/";
// const TTL = 15 * 60 * 1000;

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

//Vaiant Type Form
type Variant = {
  option1: string | null;
  option2: string | null;
  price: string;
  compare_at_price: string | null;
  available: boolean;
};

//Product Type Form
export type Product = {
  id: number;
  title: string;
  handle: string;
  variants: Variant[];
  images: { src: string }[];
};

//ProductResponse Type Form
type ProductResponse = {
  products: Product[];
};

//Item Type Form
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

// base url
const BaseUrl = "https://bustangi.pk";
// limit to fetch products
const LIMIT = 250;

//Fetches Page
async function fetchPage(path: string, page: number): Promise<Product[]> {
  const url = `${BaseUrl}${path}?limit=${LIMIT}&page=${page}`;
  const res = await fetch(url);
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
  return products;
}

//sleep function expression
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

//Fetch All Pages
export async function fetchAll(path: string): Promise<Product[]> {
  let all: Product[] = [];
  const MAX_PAGES = 20;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const products = await fetchPage(path, page);

    //if no product or any error
    if (!products || products.length === 0) {
      console.log(`Page ${page} is empty, stopping the loop`);
      break;
    }
    all.push(...products);

    if (products.length < LIMIT) {
      console.log("This page is last page", page);
      break;
    }
    await sleep(500);
  }

  return all;
}

await fetchAll("/products.json");
