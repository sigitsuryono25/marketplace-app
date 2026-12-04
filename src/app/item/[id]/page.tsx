"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  ImageOff,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Share2,
  Tag,
  User,
} from "lucide-react";
import { getCategorySlug } from "@/lib/categories";
import { useMarketplace } from "@/lib/marketplace-store";
import { Listing, Message } from "@/lib/types";
import { formatPrice, formatRelativeTime } from "@/lib/utils";

const QUICK_MESSAGES = [
  "Hi, is this still available?",
  "Can I pick this up today?",
  "Is the price negotiable?",
];

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getListingById, addMessage } = useMarketplace();

  const cachedListing = getListingById(id);
  const [listing, setListing] = useState<Listing | null>(cachedListing ?? null);
  const [loadingListing, setLoadingListing] = useState(!cachedListing);
  const [listingMessages, setListingMessages] = useState<Message[]>([]);

  const [buyerEmail, setBuyerEmail] = useState("");
  const [messageText, setMessageText] = useState("Hi, is this still available?");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!cachedListing) {
        setLoadingListing(true);
        try {
          const res = await fetch(`/api/listings/${id}`, { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            if (active && data.listing) {
              setListing(data.listing);
            }
          }
        } finally {
          if (active) setLoadingListing(false);
        }
      } else {
        setListing(cachedListing);
        setLoadingListing(false);
      }

      try {
        const msgRes = await fetch(`/api/messages?listing_id=${id}`, {
          cache: "no-store",
        });
        if (msgRes.ok) {
          const msgData = await msgRes.json();
          if (active && Array.isArray(msgData.messages)) {
            setListingMessages(msgData.messages);
          }
        }
      } catch {
        // Ignore non-fatal message fetch errors
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [id, cachedListing]);

  if (loadingListing) {
    return (
      <div className="flex-1 flex items-center justify-center p-10 text-[#65676b]">
        Loading listing details...
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl border border-[#dadde1] p-8 max-w-md w-full text-center">
          <h1 className="text-[20px] font-bold text-[#050505]">
            Listing not found
          </h1>
          <p className="text-[14px] text-[#65676b] mt-1.5">
            This item may have been removed or the link is incorrect.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] text-white text-[14px] font-semibold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const categorySlug = getCategorySlug(listing.category);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSentSuccess(false);

    if (!buyerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!messageText.trim()) {
      setError("Please enter a message for the seller.");
      return;
    }

    setIsSending(true);
    try {
      const saved = await addMessage({
        listing_id: listing.id,
        buyer_email: buyerEmail,
        seller_email: listing.seller_email,
        message: messageText,
      });

      setListingMessages((prev) => [saved, ...prev]);
      setSentSuccess(true);
      setMessageText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex-1 bg-[#f0f2f5] py-5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[14px] text-[#65676b] mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[#050505] hover:text-[#1877f2] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Marketplace
          </Link>
          <span>/</span>
          <Link
            href={`/category/${categorySlug}`}
            className="hover:text-[#1877f2] hover:underline transition-colors"
          >
            {listing.category}
          </Link>
        </div>

        {/* Main Two-Column Card */}
        <div className="bg-white rounded-xl border border-[#dadde1] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Photo */}
          <div className="lg:col-span-7 bg-[#1c1e21] flex items-center justify-center min-h-[320px] sm:min-h-[460px] lg:min-h-[580px]">
            {listing.image_url ? (
              <img
                src={listing.image_url}
                alt={listing.title}
                className="max-h-[580px] w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#b0b3b8] gap-2 p-10">
                <ImageOff className="h-12 w-12 opacity-60" />
                <span className="text-[14px]">No photo provided</span>
              </div>
            )}
          </div>

          {/* Right: Details + Message Seller */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col border-t lg:border-t-0 lg:border-l border-[#dadde1]">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-[22px] sm:text-[24px] font-bold text-[#050505] leading-snug">
                  {listing.title}
                </h1>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e4e6eb] hover:bg-[#d8dadf] text-[13px] font-semibold text-[#050505] transition-colors cursor-pointer"
                  aria-label="Copy listing link"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1e8e3e]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-[22px] font-bold text-[#050505] mt-1">
                {formatPrice(Number(listing.price))}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[13px] text-[#65676b]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Listed {formatRelativeTime(listing.created_at)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {listing.location}
                </span>
              </div>

              <div className="mt-3">
                <Link
                  href={`/category/${categorySlug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] text-[13px] font-semibold text-[#050505] transition-colors"
                >
                  <Tag className="h-3.5 w-3.5 text-[#1877f2]" />
                  {listing.category}
                </Link>
              </div>
            </div>

            <div className="my-5 border-t border-[#dadde1]" />

            {/* Description */}
            <div>
              <h2 className="text-[16px] font-bold text-[#050505] mb-1.5">
                Details
              </h2>
              <p className="text-[15px] text-[#050505] whitespace-pre-line leading-relaxed">
                {listing.description || "No description provided by the seller."}
              </p>
            </div>

            <div className="my-5 border-t border-[#dadde1]" />

            {/* Seller Information */}
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-full bg-[#e7f3ff] text-[#1877f2] flex items-center justify-center shrink-0">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#050505]">
                  Seller Information
                </div>
                <div className="flex items-center gap-1.5 text-[13px] text-[#65676b] truncate">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{listing.seller_email}</span>
                </div>
              </div>
            </div>

            {/* Message Seller Box */}
            <div className="rounded-xl bg-[#f7f8fa] border border-[#dadde1] p-4">
              <div className="flex items-center gap-2 text-[15px] font-bold text-[#050505] mb-3">
                <MessageCircle className="h-4.5 w-4.5 text-[#1877f2]" />
                <span>Send seller a message</span>
              </div>

              {/* Quick Message Chips */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {QUICK_MESSAGES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setMessageText(preset);
                      setSentSuccess(false);
                    }}
                    className="text-[12px] px-2.5 py-1 rounded-full bg-white border border-[#dadde1] hover:border-[#1877f2] hover:text-[#1877f2] text-[#050505] transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="space-y-2.5">
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Your email (e.g. buyer@example.com)"
                  className="w-full h-10 px-3 rounded-lg border border-[#dadde1] bg-white text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
                />
                <textarea
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Write a message..."
                  className="w-full p-3 rounded-lg border border-[#dadde1] bg-white text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2] resize-none"
                />

                {error && <p className="text-[12px] text-red-600">{error}</p>}

                {sentSuccess && (
                  <div className="flex items-center gap-2 text-[13px] text-[#1e8e3e] bg-[#e6f4ea] px-3 py-2 rounded-lg">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Message sent!</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full h-10 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] disabled:opacity-60 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSending ? "Sending..." : "Message Seller"}</span>
                </button>
              </form>

              {/* Messages for this listing */}
              {listingMessages.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#dadde1]">
                  <div className="text-[12px] font-semibold text-[#65676b] uppercase tracking-wide mb-2">
                    Messages ({listingMessages.length})
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {listingMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="bg-white rounded-lg border border-[#dadde1] p-2.5 text-[13px]"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#65676b] mb-1">
                          <span className="font-medium text-[#050505]">
                            {msg.buyer_email}
                          </span>
                          <span>{formatRelativeTime(msg.created_at)}</span>
                        </div>
                        <p className="text-[#050505]">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
