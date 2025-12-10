import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    redirect("/");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),transparent_50%)]" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-fuchsia-500/20 blur-[140px] animate-[spin_50s_linear_infinite]" />
        <div className="absolute bottom-[-120px] right-[-80px] h-[400px] w-[400px] rounded-full bg-cyan-400/20 blur-[160px] animate-[spin_60s_linear_infinite]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22 viewBox=%220 0 100 100%22%3E%3Cpath d=%22M0 0h100v1H0z%22 fill=%22rgba(255,255,255,0.04)%22/%3E%3C/svg%3E')]" />
      </div>
      <div className="relative z-10 w-full max-w-md space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">
            Chatrist Platform
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Sign in to continue
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Automate DMs, comments, and handoffs with one workspace.
          </p>
        </div>
        <LoginForm />
        <p className="text-center text-xs text-white/60">
          Need an account?{" "}
          <Link href="/auth/signup" className="text-white underline decoration-dotted">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
