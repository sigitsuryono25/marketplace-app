"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, MapPin, Plus, Store } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { useMarketplace } from "@/lib/marketplace-store";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "../ui/category-icon";

export function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { selectedLocation, setSelectedLocation } = useMarketplace();

  const isBrowseAll = pathname === "/";

  return (
    <div className="flex flex-col gap-1">
      {/* Primary Nav */}
      <Link
        href="/"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 px-2.5 py-2 rounded-lg text-[15px] font-medium transition-colors",
          isBrowseAll
            ? "bg-[#e7f3ff] text-[#1877f2]"
            : "text-[#050505] hover:bg-[#f0f2f5]"
        )}
      >
        <div
          className={cn(
            "h-9 w-9 rounded-full flex items-center justify-center shrink-0",
            isBrowseAll
              ? "bg-[#1877f2] text-white"
              : "bg-[#e4e6eb] text-[#050505]"
          )}
        >
          <Store className="h-5 w-5" />
        </div>
        <span>Browse all</span>
      </Link>

      {/* Create New Listing CTA */}
      <Link
        href="/create"
        onClick={onNavigate}
        className="mt-2 mb-1 flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-[#e7f3ff] hover:bg-[#dbeafe] text-[#1877f2] font-semibold text-[15px] transition-colors"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        <span>Create new listing</span>
      </Link>

      {/* Connect with Stripe CTA */}
      <Link
        href="/connect"
        onClick={onNavigate}
        className={cn(
          "flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg font-semibold text-[14px] transition-colors",
          pathname === "/connect"
            ? "bg-[#635bff] text-white"
            : "bg-[#f0f2f5] hover:bg-[#e4e6eb] text-[#050505]"
        )}
      >
        <CreditCard className="h-4 w-4" />
        <span>Connect with Stripe</span>
      </Link>

      <div className="my-2 border-t border-[#dadde1]" />

      {/* Location Filter */}
      <div className="px-2 py-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[15px] font-semibold text-[#050505]">
            Location
          </span>
        </div>
        <div className="flex items-center gap-2 text-[14px] text-[#1877f2] font-medium">
          <MapPin className="h-4 w-4 shrink-0" />
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            aria-label="Filter by location"
            className="bg-transparent focus:outline-none cursor-pointer hover:underline truncate"
          >
            <option value="All Locations">All Locations · Within 60 mi</option>
            <option value="Palo Alto, CA">Palo Alto, CA · Within 40 mi</option>
            <option value="Mountain View, CA">Mountain View, CA</option>
            <option value="San Jose, CA">San Jose, CA</option>
            <option value="Menlo Park, CA">Menlo Park, CA</option>
            <option value="Sunnyvale, CA">Sunnyvale, CA</option>
          </select>
        </div>
      </div>

      <div className="my-2 border-t border-[#dadde1]" />

      {/* Categories */}
      <div className="px-2 pt-1 pb-1.5">
        <h2 className="text-[16px] font-semibold text-[#050505]">Categories</h2>
      </div>

      <nav className="flex flex-col gap-0.5">
        {CATEGORIES.map((category) => {
          const href = `/category/${category.slug}`;
          const isActive = pathname === href;
          return (
            <Link
              key={category.slug}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-2.5 py-2 rounded-lg text-[15px] font-medium transition-colors",
                isActive
                  ? "bg-[#e7f3ff] text-[#1877f2]"
                  : "text-[#050505] hover:bg-[#f0f2f5]"
              )}
            >
              <div
                className={cn(
                  "h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors",
                  isActive
                    ? "bg-[#1877f2] text-white"
                    : "bg-[#e4e6eb] text-[#050505]"
                )}
              >
                <CategoryIcon name={category.icon} className="h-4.5 w-4.5" />
              </div>
              <span className="truncate">{category.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-[320px] xl:w-[340px] shrink-0 bg-white border-r border-[#dadde1] sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto scrollbar-thin p-3">
      <div className="px-2 pt-1 pb-3">
        <h1 className="text-[24px] font-bold tracking-tight text-[#050505]">
          Marketplace
        </h1>
      </div>
      <SidebarContent />
    </aside>
  );
}
