/**
 * Can this site make maps? Without an AI key it can't. On Vercel it also needs the database, because the daily limits
 * are counted there. If not, every "show me both sides" leads to the real posts, and never to an apology.
 */
export const hasAi = (env: Record<string, string | undefined> = process.env) =>
  Boolean(env.GEMINI_API_KEY || env.GROQ_API_KEY) && (!env.VERCEL || Boolean(env.SUPABASE_URL && env.SUPABASE_SECRET_KEY));
