"use client";

import Link from "next/link";
import { ImageOff } from "lucide-react";
import { Listing } from "@/lib/types";
import { formatPrice, formatRelativeTime } from "@/lib/utils";

export function ItemCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/item/${listing.id}`}
      className="group flex flex-col rounded-xl overflow-hidden bg-transparent transition-transform"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#e4e6eb] border border-black/5">
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-[#65676b] gap-1.5">
            <ImageOff className="h-8 w-8 opacity-60" />
            <span className="text-xs">No photo</span>
          </div>
        )}
      </div>

      <div className="pt-2 pb-1 px-0.5 flex flex-col gap-0.5">
        <div className="text-[17px] font-bold leading-snug text-[#050505]">
          {formatPrice(listing.price)}
        </div>
        <h3 className="text-[15px] font-normal leading-snug text-[#050505] line-clamp-2 group-hover:underline">
          {listing.title}
        </h3>
        <div className="text-[13px] text-[#65676b] truncate mt-0.5">
          {listing.location} · {formatRelativeTime(listing.created_at)}
        </div>
      </div>
    </Link>
  );
}
