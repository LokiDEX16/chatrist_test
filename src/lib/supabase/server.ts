import { cookies } from "next/headers";
import { createServerClient } from "@supabase/auth-helpers-nextjs";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://djnvymwkzuznqhivjlfg.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
  "sb_publishable_YM7-SP2VuqZT24icML9CIw_sTLYePDg";

export async function createSupabaseServerClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase environment variables are not set.");
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value;
      },
      set() {
        // no-op in server components
      },
      remove() {
        // no-op
      },
    },
  });
}
