/**
 * Next.js puts everything that starts with NEXT_PUBLIC_ into the page, where anybody can read it. A key there is a
 * mistake, except for the two that Supabase makes for exactly that. (We don't use those, but Vercel adds them.)
 */
export const isExposed = (name: string) => /^NEXT_PUBLIC_.*(KEY|SECRET|TOKEN|PASSWORD)/.test(name) && !/^NEXT_PUBLIC_SUPABASE_(ANON|PUBLISHABLE)_KEY$/.test(name);
