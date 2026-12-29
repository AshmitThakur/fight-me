import type { MetadataRoute } from "next";
import { CHATS } from "@/lib/chats";
import { DEBATES } from "@/lib/debates";

/** Vercel tells us the address. On your own computer it is this one. */
const HOME = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

/** The pages that search engines should know. Maps that visitors make aren't in here: nobody has read them yet. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/debates", "/now", "/today", "/play", "/fight", "/mod", "/facts", "/guess", "/higher", "/lineup", "/timeline", "/lore", "/chats", "/about", "/credits"];
  return [...pages, ...DEBATES.map((d) => `/debate/${d.slug}`), ...CHATS.map((c) => `/chats/${c.slug}`)].map((path) => ({ url: HOME + path }));
}
