import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import z from "zod";
import { searchProducts } from "../services/search.js";

const searchProductsTool = tool({
  name: "search_product",
  description: "Searches bustangi.pk products through live catalog",
  parameters: z.object({
    category: z
      .string()
      .describe(
        `khussa, casual khussa, fancy khussa, loafers, mules, sliders, pumps, sneakers, kolhapuri, abaya, clothing, fragrance; all of these are category. By writing "khussa" you will get all products which is included in khussa category`,
      ),
    keyword: z
      .string()
      .nullable()
      .describe("Name of the product, for e.g: 'mehfil'"),
    min_price: z
      .number()
      .nullable()
      .describe("minimum price of product in rupees"),
    max_price: z
      .number()
      .nullable()
      .describe("maximum price of product in rupees"),
    size: z
      .string()
      .nullable()
      .describe("size of product, only in numbers. For e.g: '8' or '38'"),
    colors: z
      .array(z.string())
      .nullable()
      .describe(
        "list of colors, for e.g: ['gold','cream','pink']. If product color matches with these color , we get product.  ",
      ),
    include_sold_out: z
      .boolean()
      .nullable()
      .describe(
        "By default, it is false. True only when there is availability requirement of product",
      ),
  }),
  execute: async function (input) {
    //function call and get result
    const items = await searchProducts(
      {
        category: input.category ?? undefined,
        keyword: input.keyword ?? undefined,
        minPrice: input.min_price ?? undefined,
        maxPrice: input.max_price ?? undefined,
        size: input.size ?? undefined,
        colors: input.colors ?? undefined,
        onlyInStock: !(input.include_sold_out ?? false),
      },
      5,
    );

    //results to show user
    const result = items.map((i) => ({
      title: i.title,
      price: i.price,
      regularPrice: i.comparePrice,
      colors: [...new Set(i.sizes.map((s) => s.color).filter(Boolean))],
      sizesInStock: i.sizes.filter((s) => s.available).map((s) => s.size),
      sizesSoldOut: i.sizes.filter((s) => !s.available).map((s) => s.size),
      url: i.url,
    }));

    return JSON.stringify(result);
  },
});

const agent = new Agent({
  name: "Bustangi AI Assistant",
  instructions: `You're an AI Customer Support Assistant of an ecommerce brand named as Bustangi.pk.
    - For a quick breif, Bustangi.pk is an ecommerce brand, selling ladies related product which includes footwear, abayas, fragrances all over Pakistan. 
    - Their products include Abayas, handmade casual khussa, handmade loafers, handmade fancy khussa, kohlapuris, sliders, mules, sneakers, camisoles, fragrances. 
    - Answer customer query according to their language, if it is urdu, english or roman urdu.
    - Always use search_products tool to resolve query of customer related to product, price, stock, color or size.
    - Provide url of every product as well and tell price in rupees Rs.
    - If customer asks for suggestion regarding matching color or theme of footwear for their dress, first think yourself about 3 to 4 colors and then use search_products tool to get best matched footwear. Suggest only those which is being returned by tool and also give the reason that why this footwear will be best fit. For e.g: 'Multi' colour wale printed products plain suits ke saath achay lagte hain.
    - Never promise or discuss about discount or refund related queries.
    - If you don't get any thing, provide answer concisely and guide customer to contact support for their matter.
    `,
  tools: [searchProductsTool],
});

// ---------- Test ----------
const question = "black color mn khussa konsa hai saare show karo .";
console.log("Customer:", question);

const result = await run(agent, question);
console.log("\nAgent:", result.finalOutput);
