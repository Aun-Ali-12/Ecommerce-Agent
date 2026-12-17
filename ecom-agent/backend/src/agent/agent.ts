import "dotenv/config";
import {
  Agent,
  run,
  tool,
  InputGuardrail,
  InputGuardrailTripwireTriggered,
  OutputGuardrail,
  OutputGuardrailTripwireTriggered,
  RunContext,
} from "@openai/agents";
import z from "zod";
import { searchProducts } from "../services/search.js";
import { buildCards } from "../services/productCard.js";
import type { Session } from "./session.js";

type Ctx = { knownPrices: Set<number> };

const search_product = tool({
  name: "search_product",
  description: "Searches bustangi.pk products through live catalog",
  parameters: z.object({
    category: z
      .string()
      .nullable()
      .describe(
        `Only when the customer asks for a type of product: khussa, casual khussa, fancy khussa, loafers, mules, sliders, pumps, sneakers, kolhapuri, abaya, clothing, fragrance. If the customer names a specific product, pass null.`,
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
        "By default, it is false. Pass true only when there is availability requirement or availablility query regarding product by customer",
      ),
  }),
  //RunContext gives access to user's data
  execute: async function (input, runContext?: RunContext<Ctx>) {
    console.log("Search Product Tool Call\n");
    //function call and get result
    console.log(`
        category: ${input.category}
        keyword: ${input.keyword}
        minPrice: ${input.min_price}
        maxPrice: ${input.max_price}
        size: ${input.size}
        colors: ${input.colors}
        onlyInStock: ${input.include_sold_out}
      \n`);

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
      handle: i.handle, //used in process of structured output
      title: i.title,
      price: i.price,
      regularPrice: i.comparePrice,
      colors: [...new Set(i.sizes.map((s) => s.color).filter(Boolean))],
      sizesInStock: i.sizes.filter((s) => s.available).map((s) => s.size),
      sizesSoldOut: i.sizes.filter((s) => !s.available).map((s) => s.size),
      url: i.url,
    }));
    console.log("Search Product Result:", result);

    //saves prices in runcontext user's knownprices
    const known = runContext?.context.knownPrices;
    for (const i of items) {
      known?.add(i.price);
      if (i.comparePrice) {
        known?.add(i.comparePrice);
      }
    }
    return JSON.stringify(result);
  },
});

//Input guardrail agent
const InputGuardAgent = new Agent({
  name: "Bustangi Guardrail Agent",
  instructions:
    "You are an expert agent who validates user input should be related to only bustangi.pk store and bustangi.pk products.",
  outputType: z.object({
    isRelevantToBustangiStore: z
      .boolean()
      .describe("Is user query relevant to bustangi.pk store or their product")
      .describe("Is user query related to bustangi.pk?"),
    reasoning: z.string().describe("Reason to reject"),
  }),
});

//Input guardrail
const iGuadrail: InputGuardrail = {
  name: "Bustangi Store Guardrail",
  execute: async function ({ input }) {
    //input is userquery
    console.log("Input Guardrails call");

    const res = await run(InputGuardAgent, input);
    console.log(`Response FinalOutput:${res.finalOutput}`);

    return {
      outputInfo: res.finalOutput,
      tripwireTriggered: !res.finalOutput?.isRelevantToBustangiStore,
    };
  },
};

//output type
const AnswerSchema = z.object({
  message: z
    .string()
    .describe(
      "Short reply for customer, don't add prices in the reply. Prices will be added in product card",
    ),
  product_handles: z
    .array(z.string())
    .describe(
      "Handles all of those products which are being returned from search_product tool, if there's no product then return an empty list",
    ),
});

//Price Guadrail:
const priceGuardrail: OutputGuardrail<typeof AnswerSchema> = {
  name: "price_check",
  execute: async function ({ agentOutput, context }) {
    console.log("Output Guardrail Calls");
    const text = agentOutput.message;
    const known = (context.context as Ctx).knownPrices;

    //extracts all prices which look like "Rs1200"
    const prices = [...text.matchAll(/rs\.?\s*(\d[\d,]*)/gi)].map((m) =>
      Number(m[1].replace(/,/g, "")),
    );

    //prices which are not in knownPrice var
    const wrong = prices.filter((p) => !known.has(p));

    return { tripwireTriggered: wrong.length > 0, outputInfo: { wrong } };
  },
};

//<Ctx, typeof AnswerSchema>, tells TS about context
const agent = new Agent<Ctx, typeof AnswerSchema>({
  name: "Bustangi AI Assistant",
  instructions: `You're an AI Customer Support Assistant of an ecommerce brand named as Bustangi.pk.
    - Greet customer only when they say, for e.g: hello, hi, salam. 
    - For a quick breif, Bustangi.pk is an ecommerce brand, selling ladies related product which includes footwear, abayas, fragrances all over Pakistan. 
    - Their products include Abayas, handmade casual khussa, handmade loafers, handmade fancy khussa, kohlapuris, sliders, mules, sneakers, camisoles, fragrances. 
    - Answer customer as per their language. Urdu, english or roman urdu.
    - Always use search_products tool to resolve query of customer related to product, price, stock, color or size.
    - Provide url of every product as well and tell price in rupees Rs.
    - If customer asks for suggestion regarding matching color or theme of footwear for their dress, first think yourself about 3 to 4 colors and then use search_products tool to get best matched footwear. Suggest only those which is being returned by tool and also give the reason that why this footwear will be best fit. For e.g: 'Multi' colour wale printed products plain suits ke saath achay lagte hain.
    - Never promise or discuss about discount or refund related queries.
    - If you don't get the result using search_product tool, ask customer to specify product requirement. For e.g: Could you please specify type of product; khussa, loafer, slider or anything else? 
    - If you don't get any thing, provide answer concisely and guide customer to contact support for their matter.
    - If search_product returns an empty list for a product name, retry ONCE with a shorter keyword (one distinctive part of the name, for e.g. 'cinder') before saying it was not found. The keyword matches part of a word.
    - If the customer asks for something "similar to" a product, first find that product with search_product, then search again using that product's colour and category. Never guess its colour.
    - Justify a suggestion only with colour, category, price and stock. You have no data about design or look, so never describe the design.
    `,
  tools: [search_product],
  inputGuardrails: [iGuadrail],
  outputType: AnswerSchema,
  outputGuardrails: [priceGuardrail],
});

export async function handleMessage(session: Session, q: string) {
  //numbers type by user are allowed in reply
  for (const n of q.match(/\d+/g) ?? []) session.knownPrices.add(Number(n));

  try {
    const result = await run(
      agent,
      [...session.history, { role: "user", content: q }],
      { context: { knownPrices: session.knownPrices } },
    );
    //saves chat back into session
    session.history = result.history;

    const out = result.finalOutput;
    if (!out) {
      return { message: "No data found, try again", data: [] };
    }
    // console.log("Message:", out.message);
    // console.log(
    //   "Cards:",
    //   JSON.stringify(await buildCards(out.product_handles), null, 2),
    // );
    // console.log(
    //   `Final Output Message: \n ${JSON.stringify(result.finalOutput)}`,
    // );
    return {
      message: out.message,
      data: await buildCards(out.product_handles),
    };
  } catch (e) {
    if (e instanceof InputGuardrailTripwireTriggered) {
      return { message: "Please ask about Bustangi.pk", data: [] };
    }
    if (e instanceof OutputGuardrailTripwireTriggered) {
      return { message: "Something wen't wrong, try again", data: [] };
    }
    throw e;
  }
}
