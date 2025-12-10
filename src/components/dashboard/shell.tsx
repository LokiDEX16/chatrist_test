import { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { MobileNav } from "./mobile-nav";

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen text-slate-100">
      <Sidebar />
      <div className="relative flex flex-1 flex-col">
        <div className="absolute inset-x-0 top-0 z-0 h-56 bg-gradient-to-b from-white/10 to-transparent blur-3xl" />
        <Topbar />
        <div className="border-b border-white/10 px-4 py-3 backdrop-blur lg:hidden">
          <MobileNav />
        </div>
        <main
          id="main-content"
          className="relative z-10 flex-1 px-4 py-8 sm:px-8 lg:px-12"
        >
          <div className="mx-auto w-full max-w-6xl space-y-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
