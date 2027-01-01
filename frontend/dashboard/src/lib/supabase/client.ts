import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const domain = process.env.NEXT_PUBLIC_SUPABASE_COOKIE_DOMAIN?.trim();
  const cookieOptions = {
    ...(domain ? { domain } : {}),
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
  };
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookieOptions },
  );
}
