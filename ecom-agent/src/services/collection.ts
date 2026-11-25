type Collection = {
  title: string;
  handle: string;
  products_count: number;
};

const res = await fetch("https://bustangi.pk/collections.json?limit=250");
const text = await res.text();

console.log("Status:", res.status, "| body length:", text.length);

if (!res.ok || !text.trim()) {
  console.log("Masla aaya, browser mein link khol kar dekho");
  process.exit(1);
}

const data = JSON.parse(text) as { collections: Collection[] };

console.log("Total collections:", data.collections.length, "\n");

for (const c of data.collections) {
  console.log(
    `${c.handle.padEnd(30)} | ${String(c.products_count).padStart(4)} products | ${c.title}`,
  );
}
