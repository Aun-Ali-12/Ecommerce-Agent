import { getCatalog } from "./catalog.js";
import { type Item } from "./catalog.js";

//Create Cards for Products
export async function buildCards(handles: string[]) {
  const catalog = await getCatalog();
  //new Set removes duplicate titles, [] use to make lists
  return (
    [...new Set(handles)]
      //extracts out product by matching handles return from agent and catalog var
      .map((h) => catalog.find((i) => i.handle === h))
      //filter removes undefined, came from find() for unmatched handle
      //i is Item tells TS ,List carries proper items
      .filter((i): i is Item => !!i)
      .slice(0, 5)
      .map((i) => ({
        title: i.title,
        price: i.price,
        regularPrice: i.comparePrice,
        image: i.image,
        url: i.url,
        sizesInStock: i.sizes.filter((s) => s.available).map((s) => s.size),
      }))
  );
}
