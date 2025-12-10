"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Menu, X } from "lucide-react";
import { sidebarNav } from "@/lib/nav";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  function handleNavigate() {
    setIsOpen(false);
  }

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        aria-label="Toggle navigation menu"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen ? (
        <>
          <div
            className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />
          <nav className="fixed inset-y-0 right-0 z-40 w-72 bg-white p-6 shadow-2xl">
            <div className="mb-6 text-sm font-semibold text-slate-900">
              Navigation
            </div>
            <div className="space-y-1">
              {sidebarNav.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavigate}
                    className={clsx(
                      "block rounded-2xl px-4 py-2 text-sm font-medium",
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-50",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
