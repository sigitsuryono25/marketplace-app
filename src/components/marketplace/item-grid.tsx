"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, MapPin, SearchX, SlidersHorizontal, Tag } from "lucide-react";
import { CATEGORIES, getCategoryBySlug } from "@/lib/categories";
import { useMarketplace } from "@/lib/marketplace-store";
import { cn } from "@/lib/utils";
import { ItemCard } from "./item-card";

type SortOption = "newest" | "price-asc" | "price-desc";

export function ItemGrid({ categorySlug }: { categorySlug?: string }) {
  const {
    listings,
    searchQuery,
    setSearchQuery,
    selectedLocation,
    setSelectedLocation,
    isHydrated,
  } = useMarketplace();
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const activeCategory = categorySlug
    ? getCategoryBySlug(categorySlug)
    : undefined;

  const filteredListings = listings
    .filter((item) => {
      if (activeCategory) {
        if (item.category.toLowerCase() !== activeCategory.name.toLowerCase()) {
          return false;
        }
      }

      if (
        selectedLocation &&
        selectedLocation !== "All Locations" &&
        selectedLocation !== "Palo Alto, CA"
      ) {
        if (item.location.toLowerCase() !== selectedLocation.toLowerCase()) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const haystack = [
          item.title,
          item.description ?? "",
          item.category,
          item.location,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

  return (
    <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-7">
      {/* Mobile Category Pills */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-3 -mx-1 px-1 scrollbar-thin">
        <Link
          href="/"
          className={cn(
            "shrink-0 px-3.5 py-1.5 rounded-full text-[14px] font-semibold transition-colors",
            !categorySlug
              ? "bg-[#e7f3ff] text-[#1877f2]"
              : "bg-white text-[#050505] border border-[#dadde1]"
          )}
        >
          All
        </Link>
        {CATEGORIES.slice(0, 10).map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className={cn(
              "shrink-0 px-3.5 py-1.5 rounded-full text-[14px] font-semibold transition-colors",
              categorySlug === cat.slug
                ? "bg-[#e7f3ff] text-[#1877f2]"
                : "bg-white text-[#050505] border border-[#dadde1]"
            )}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#050505] flex items-center gap-2">
            {activeCategory ? (
              <>
                <Tag className="h-5 w-5 text-[#1877f2]" />
                <span>{activeCategory.name}</span>
              </>
            ) : (
              <span>Today&apos;s picks</span>
            )}
          </h2>
          {searchQuery.trim() && (
            <p className="text-[14px] text-[#65676b] mt-0.5">
              Showing {filteredListings.length}{" "}
              {filteredListings.length === 1 ? "result" : "results"} for &ldquo;
              <span className="font-medium text-[#050505]">{searchQuery}</span>
              &rdquo;
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#dadde1] rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#050505]">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#65676b]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort listings"
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              setSelectedLocation(
                selectedLocation === "All Locations"
                  ? "Palo Alto, CA"
                  : "All Locations"
              )
            }
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1877f2] hover:bg-[#e7f3ff] px-3 py-1.5 rounded-lg transition-colors"
          >
            <MapPin className="h-4 w-4" />
            <span>
              {selectedLocation === "All Locations"
                ? "All Locations"
                : `${selectedLocation} · 40 mi`}
            </span>
          </button>
        </div>
      </div>

      {/* Grid or Empty State */}
      {!isHydrated ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2 animate-pulse">
              <div className="aspect-square w-full rounded-xl bg-[#e4e6eb]" />
              <div className="h-4 w-20 bg-[#e4e6eb] rounded" />
              <div className="h-4 w-full bg-[#e4e6eb] rounded" />
            </div>
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#dadde1] p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto mt-6">
          <div className="h-14 w-14 rounded-full bg-[#f0f2f5] flex items-center justify-center text-[#65676b] mb-3">
            <SearchX className="h-7 w-7" />
          </div>
          <h3 className="text-[18px] font-bold text-[#050505]">
            No listings found
          </h3>
          <p className="text-[14px] text-[#65676b] mt-1 max-w-sm">
            Try adjusting your search keywords, changing the category, or
            creating a new listing.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
            {(searchQuery || categorySlug || selectedLocation !== "All Locations") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedLocation("All Locations");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#e4e6eb] hover:bg-[#d8dadf] text-[14px] font-semibold text-[#050505] transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Reset filters
              </button>
            )}
            <Link
              href="/create"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] text-[14px] font-semibold text-white transition-colors"
            >
              Create listing
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-3.5 gap-y-5">
          {filteredListings.map((listing) => (
            <ItemCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
