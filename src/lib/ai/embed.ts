import { GoogleGenAI } from "@google/genai";

const SIZE = 768; // the same as in the database

/**
 * Turns a claim into 768 numbers, so claims that mean nearly the same thing end up close together. It is only used
 * to suggest a map that already exists. If it fails, there is no suggestion and nothing else changes.
 */
export async function embedClaim(claim: string, apiKey = process.env.GEMINI_API_KEY): Promise<number[] | null> {
  if (!apiKey) return null;
  try {
    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 6_000, retryOptions: { attempts: 1 } } });
    const res = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: [{ role: "user", parts: [{ text: `task: sentence similarity | query: ${claim}` }] }],
      config: { outputDimensionality: SIZE },
    });
    const numbers = res.embeddings?.[0]?.values;
    return numbers?.length === SIZE ? numbers : null;
  } catch {
    return null;
  }
}
