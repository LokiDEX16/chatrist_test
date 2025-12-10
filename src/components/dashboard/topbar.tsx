"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, ChevronDown, LogOut, Search, User } from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function Topbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) {
        setUser(data.user ?? null);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleSignOut() {
    setIsSigningOut(true);
    await supabase.auth.signOut();
    window.location.href = "/auth/login";
  }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-black/30 px-6 py-4 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <WorkspaceSwitcher />
        <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 md:flex">
          <Search className="h-4 w-4 text-white/50" />
          <input
            type="search"
            placeholder="Search across workspaces"
            className="w-48 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="glass" size="icon" aria-label="Notifications">
          <Bell className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-3 py-2">
          <div className="text-right text-xs">
            <p className="font-semibold text-white">
              {user?.user_metadata?.full_name ?? "Chatrist Admin"}
            </p>
            <p className="text-white/60">{user?.email ?? "anonymous"}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white">
            <User className="h-5 w-5" />
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-white/70"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <LogOut className="h-4 w-4" />
            {isSigningOut ? "Signing out..." : "Sign out"}
          </Button>
          <ChevronDown className="hidden h-4 w-4 text-white/60 lg:block" />
        </div>
      </div>
    </header>
  );
}
