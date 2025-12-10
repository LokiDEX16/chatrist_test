import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AuthCallbackPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <p className="text-sm font-semibold text-slate-900">
        Finishing authentication…
      </p>
      <p className="mt-2 text-sm text-slate-500">
        If you are not redirected automatically, return to the dashboard.
      </p>
    </div>
  );
}
