import { expect, it } from "vitest";
import { isExposed } from "./exposed";

it.each(["NEXT_PUBLIC_GEMINI_API_KEY", "NEXT_PUBLIC_SUPABASE_SECRET_KEY", "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"])("warns about %s", (name) => expect(isExposed(name)).toBe(true));
it.each(["NEXT_PUBLIC_SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"])("is fine with %s", (name) => expect(isExposed(name)).toBe(false));
