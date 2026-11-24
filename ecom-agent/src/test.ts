import { openai } from "./config.js";


const res = await openai.embeddings.create({
  model: "text-embedding-3-small",
  input: "casual khussa under 2000",
});

console.log("Embeddings Length:", res.data[0].embedding.length);
