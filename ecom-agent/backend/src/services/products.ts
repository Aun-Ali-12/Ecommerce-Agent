//Variant Type Form
export type Variant = {
  option1: string | null;
  option2: string | null;
  option3: string | null;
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

// base url
const BaseUrl = "https://bustangi.pk";
// limit to fetch products
const LIMIT = 250;

//Fetches Single Page
async function fetchPage(path: string, page: number): Promise<Product[]> {
  const url = `${BaseUrl}${path}?limit=${LIMIT}&page=${page}`;
  const res = await fetch(url);
  const text = await res.text();

  if (!res.ok || !text.trim()) {
    console.log(
      `[fetchPage] SKIP:${url} | Status: ${res.status} | Text: ${text.length}`,
    );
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
  const all: Product[] = [];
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
      break;
    }
    await sleep(500);
  }

  return all;
}
