"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import { Listing, Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const listingId = searchParams.get("listing_id");
  const accountId = searchParams.get("account_id");

  const [loading, setLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState(
    sessionId ? "" : "Missing checkout session ID."
  );
  const [order, setOrder] = useState<Order | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    const params = new URLSearchParams({ session_id: sessionId });
    if (listingId) params.set("listing_id", listingId);
    if (accountId) params.set("account_id", accountId);

    fetch(`/api/stripe/checkout/verify?${params.toString()}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to verify order");
        if (active) {
          setOrder(data.order ?? null);
          setListing(data.listing ?? null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to verify order"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, listingId, accountId]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-[#65676b] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#1877f2]" />
        <p className="text-[15px]">Confirming your payment...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#f0f2f5] py-10 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-xl border border-[#dadde1] shadow-sm p-6 sm:p-8">
        {error ? (
          <div className="text-center">
            <h1 className="text-[22px] font-bold text-[#050505]">
              Unable to verify order
            </h1>
            <p className="text-[14px] text-red-600 mt-2">{error}</p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] text-white font-semibold text-[14px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center">
              <div className="h-14 w-14 rounded-full bg-[#e6f4ea] text-[#1e8e3e] flex items-center justify-center mb-3">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="text-[24px] font-bold text-[#050505]">
                Payment Successful!
              </h1>
              <p className="text-[14px] text-[#65676b] mt-1">
                Your order has been confirmed and the item is now marked as{" "}
                <span className="font-semibold text-[#050505]">Sold</span>.
              </p>
            </div>

            {listing && (
              <div className="mt-6 flex items-center gap-3.5 p-3.5 rounded-xl bg-[#f7f8fa] border border-[#dadde1]">
                {listing.image_url && (
                  <img
                    src={listing.image_url}
                    alt={listing.title}
                    className="h-16 w-16 rounded-lg object-cover shrink-0 border border-black/5"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[11px] font-bold uppercase">
                      Sold
                    </span>
                    <span className="text-[12px] text-[#65676b] truncate">
                      {listing.category}
                    </span>
                  </div>
                  <div className="text-[15px] font-bold text-[#050505] truncate mt-0.5">
                    {listing.title}
                  </div>
                  <div className="text-[14px] font-semibold text-[#050505]">
                    {formatPrice(Number(listing.price))}
                  </div>
                </div>
              </div>
            )}

            {order && (
              <div className="mt-5 rounded-xl border border-[#dadde1] p-4 space-y-2 text-[13px]">
                <div className="flex items-center gap-2 font-bold text-[#050505] text-[14px] mb-1">
                  <PackageCheck className="h-4 w-4 text-[#1877f2]" />
                  <span>Order Summary</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#65676b]">Order ID</span>
                  <code className="font-mono text-[12px] text-[#050505]">
                    {order.id.slice(0, 12)}...
                  </code>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#65676b]">Status</span>
                  <span className="font-semibold text-[#1e8e3e] uppercase">
                    {order.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#65676b]">Total Paid</span>
                  <span className="font-semibold text-[#050505]">
                    {formatPrice(order.amount_cents / 100)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#65676b]">Platform Fee (10%)</span>
                  <span className="text-[#050505]">
                    {formatPrice(order.platform_fee_cents / 100)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#65676b]">Seller Payout (90%)</span>
                  <span className="font-semibold text-[#050505]">
                    {formatPrice(
                      (order.amount_cents - order.platform_fee_cents) / 100
                    )}
                  </span>
                </div>
                {order.buyer_email && (
                  <div className="flex justify-between">
                    <span className="text-[#65676b]">Buyer Email</span>
                    <span className="text-[#050505]">{order.buyer_email}</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {listing && (
                <Link
                  href={`/item/${listing.id}`}
                  className="flex-1 min-w-[160px] h-10 rounded-lg bg-[#e4e6eb] hover:bg-[#d8dadf] text-[#050505] font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  View Listing
                </Link>
              )}
              <Link
                href="/"
                className="flex-1 min-w-[160px] h-10 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] text-white font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Marketplace
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-10 text-[#65676b]">
          Loading order confirmation...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
