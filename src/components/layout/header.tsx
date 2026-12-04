"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Menu,
  Plus,
  Search,
  Store,
  X,
} from "lucide-react";
import { useMarketplace } from "@/lib/marketplace-store";
import { useState } from "react";
import { SidebarContent } from "./sidebar";

export function Header() {
  const { searchQuery, setSearchQuery } = useMarketplace();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (pathname !== "/" && !pathname.startsWith("/category/")) {
      router.push("/");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 w-full bg-white border-b border-[#dadde1] shadow-[0_1px_2px_rgba(0,0,0,0.05)] px-3 sm:px-4 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#e4e6eb] hover:bg-[#d8dadf] text-[#050505] transition-colors"
            aria-label="Open categories menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            onClick={() => setSearchQuery("")}
            className="flex items-center gap-2.5 group"
          >
            <div className="h-10 w-10 rounded-full bg-[#1877f2] flex items-center justify-center text-white shadow-sm group-hover:bg-[#166fe5] transition-colors">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-[20px] font-bold tracking-tight text-[#050505] hidden sm:inline">
              Marketplace
            </span>
          </Link>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative flex items-center">
            <Search className="h-4 w-4 text-[#65676b] absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search Marketplace"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-[#f0f2f5] text-[15px] text-[#050505] placeholder:text-[#65676b] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:bg-white border border-transparent focus:border-[#1877f2]/40 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 h-6 w-6 rounded-full hover:bg-[#e4e6eb] flex items-center justify-center text-[#65676b]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/connect"
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#e4e6eb] hover:bg-[#d8dadf] text-[#050505] text-[13px] font-semibold transition-colors"
          >
            <CreditCard className="h-4 w-4 text-[#635bff]" />
            <span>Connect Stripe</span>
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#1877f2] hover:bg-[#166fe5] text-white text-[14px] font-semibold shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Create listing</span>
            <span className="sm:hidden">Sell</span>
          </Link>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[300px] max-w-[85vw] bg-white h-full overflow-y-auto shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#dadde1]">
              <span className="text-[20px] font-bold text-[#050505]">
                Marketplace
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-9 w-9 rounded-full bg-[#e4e6eb] hover:bg-[#d8dadf] flex items-center justify-center text-[#050505]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-3">
              <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
