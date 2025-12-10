"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { sidebarNav } from "@/lib/nav";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-white/5 px-5 py-8 backdrop-blur-2xl lg:block">
      <div className="mb-10 px-1">
        <div className="text-xs font-semibold uppercase tracking-[0.5em] text-white/60">
          Chatrist
        </div>
        <p className="text-base font-semibold text-white">Automation OS</p>
      </div>

      <nav className="space-y-1.5" aria-label="Primary">
        {sidebarNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all",
                isActive
                  ? "bg-gradient-to-r from-violet-600/80 to-cyan-400/70 text-white shadow-lg shadow-violet-500/30"
                  : "text-white/70 hover:bg-white/5",
              )}
            >
              <Icon
                className={clsx(
                  "h-5 w-5",
                  isActive ? "text-white" : "text-white/50",
                )}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-12 rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-5 text-sm text-white/80">
        <p className="text-base font-semibold text-white">Need another workspace?</p>
        <p className="mt-2 text-sm">
          Spin up environments for new brands or storefronts in a single click.
        </p>
        <Link
          href="/workspaces"
          className="mt-4 inline-flex items-center text-sm font-semibold text-cyan-200"
        >
          Manage workspaces →
        </Link>
      </div>
    </aside>
  );
}
