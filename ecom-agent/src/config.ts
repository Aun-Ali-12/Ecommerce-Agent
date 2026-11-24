import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { OpenAI } from "openai/client.js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

//Checks if url or key undefined
if (!url || !key) {
  throw new Error("SUPABASE URL or SUPABASE KEY is missing.");
}
export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const supabase = createClient(url, key);
