import { searchProducts } from "./search.js";
import type { Item } from "./catalog.js";

import { getCatalog } from "./catalog.js";

function show(title: string, items: Item[]) {
  console.log(`\n===== ${title} =====`);
  if (items.length === 0) console.log("Koi product nahi mila");
  for (const i of items) {
    const inStock = i.sizes.filter((s) => s.available).map((s) => s.size);
    console.log(`- ${i.title} | Rs.${i.price} | [${i.categories.join(", ")}] | sizes: ${inStock.join(", ")}`);
  }
}

show("Maroon suit: gold/cream/black loafers", await searchProducts({ category: "loafers", colors: ["gold", "cream", "black"] }));
// // show("Khussa, size 8", await searchProducts({ category: "khussa", size: "8" }));
// // show("Sneakers", await searchProducts({ category: "sneakers" }));
// // show("Keyword: mehfil", await searchProducts({ keyword: "mehfil" }));

// const khussa = await searchProducts({ category: "khussa", onlyInStock: false }, 3);
// console.log("\nKhussa ke size labels:", khussa.map((i) => i.sizes.map((s) => s.size)));

let items = await getCatalog()
for (const i of items) {
    console.log("Title:",i.title);
    console.log("\nSizes:", i.sizes.slice(0,3));
}