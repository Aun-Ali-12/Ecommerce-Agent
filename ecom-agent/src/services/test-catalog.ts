// import { getCatalog } from "./catalog.js";

// const items = await getCatalog();
// console.log("Total products:", items.length);
// console.log("Stock mein:", items.filter((i) => i.available).length);
// console.log(
//   "Bina category:",
//   items.filter((i) => i.categories.length === 0).length,
// );

// console.log("\nPehle 5 products:");
// for (const i of items.slice(0, 5)) {
//   const inStock = i.sizes.filter((s) => s.available).map((s) => s.size);
//   console.log(`- ${i.title} | Rs.${i.price} | [${i.categories.join(", ")}] | sizes: ${inStock.join(", ") || "sold out"}`);
// }