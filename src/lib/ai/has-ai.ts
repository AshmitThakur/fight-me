/** Without an AI key there are no maps. Then every "show me both sides" leads to the real posts, and never to an apology. */
export const hasAi = (env: Record<string, string | undefined> = process.env) => Boolean(env.GEMINI_API_KEY || env.GROQ_API_KEY);
