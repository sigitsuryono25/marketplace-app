"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { SellerAccount } from "@/lib/types";

function ConnectStripeContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const accountIdParam = searchParams.get("account_id") || "";
  const isRefresh = searchParams.get("refresh") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [account, setAccount] = useState<SellerAccount | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(
    Boolean(initialEmail || accountIdParam)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!initialEmail && !accountIdParam) return;
    let active = true;

    const params = new URLSearchParams();
    if (accountIdParam) params.set("account_id", accountIdParam);
    else if (initialEmail) params.set("email", initialEmail);

    fetch(`/api/stripe/connect/status?${params.toString()}`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (active && data.account) {
          setAccount(data.account);
          if (!email && data.account.email) setEmail(data.account.email);
        }
      })
      .catch(() => {
        // Ignore initial lookup errors
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [initialEmail, accountIdParam, email]);

  const handleCheckStatus = async () => {
    setError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid seller email to check status.");
      return;
    }
    setLoadingStatus(true);
    try {
      const res = await fetch(
        `/api/stripe/connect/status?email=${encodeURIComponent(email.trim())}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to check status");
      setAccount(data.account);
      if (!data.account) {
        setError("No Stripe Connect account found for this email yet.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to check status");
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid seller email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/stripe/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to start Stripe onboarding");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to start Stripe onboarding"
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#f0f2f5] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#65676b] hover:text-[#050505] mb-5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="bg-white rounded-xl border border-[#dadde1] shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 rounded-full bg-[#e7f3ff] text-[#1877f2] flex items-center justify-center shrink-0">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-[22px] sm:text-[24px] font-bold text-[#050505]">
                Connect with Stripe
              </h1>
              <p className="text-[14px] text-[#65676b]">
                Enable instant &ldquo;Buy Now&rdquo; checkout on all your
                Marketplace listings.
              </p>
            </div>
          </div>

          {isRefresh && (
            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[13px] text-amber-800">
              Your onboarding link expired. Enter your email below to continue
              where you left off.
            </div>
          )}

          <form onSubmit={handleConnect} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="seller-email"
                className="block text-[13px] font-semibold text-[#050505] mb-1.5"
              >
                Seller Email <span className="text-red-500">*</span>
              </label>
              <input
                id="seller-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com (must match your listing email)"
                className="w-full h-11 px-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
              />
              <p className="text-[12px] text-[#65676b] mt-1.5">
                Every listing with this seller email will automatically display
                a <strong>Buy Now</strong> button once onboarding is complete.
              </p>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-w-[200px] h-11 px-5 rounded-lg bg-[#635bff] hover:bg-[#5248e5] disabled:opacity-60 text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {account && !account.charges_enabled
                        ? "Continue Stripe Onboarding"
                        : account?.charges_enabled
                        ? "Manage / Update Stripe"
                        : "Connect with Stripe"}
                    </span>
                    <ExternalLink className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={loadingStatus}
                className="h-11 px-4 rounded-lg bg-[#e4e6eb] hover:bg-[#d8dadf] text-[#050505] font-semibold text-[14px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {loadingStatus ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Check Status</span>
                )}
              </button>
            </div>
          </form>

          {/* Status Panel */}
          {account && (
            <div className="mt-6 pt-6 border-t border-[#dadde1]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-[16px] font-bold text-[#050505]">
                  Onboarding Status
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${
                    account.charges_enabled
                      ? "bg-[#e6f4ea] text-[#1e8e3e]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {account.charges_enabled ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ready to Receive Payments
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" />
                      Onboarding Incomplete
                    </>
                  )}
                </span>
              </div>

              <div className="rounded-xl bg-[#f7f8fa] border border-[#dadde1] p-4 space-y-2 text-[13px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#65676b]">Seller Email</span>
                  <span className="font-semibold text-[#050505]">
                    {account.email}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#65676b]">Connected Account ID</span>
                  <code className="font-mono text-[12px] text-[#050505]">
                    {account.stripe_account_id}
                  </code>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#65676b]">Charges Enabled</span>
                  <span className="font-semibold text-[#050505]">
                    {account.charges_enabled ? "Yes" : "No"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#65676b]">Payouts Enabled</span>
                  <span className="font-semibold text-[#050505]">
                    {account.payouts_enabled ? "Yes" : "No"}
                  </span>
                </div>
              </div>

              {account.charges_enabled && (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    href="/create/item"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] text-white text-[14px] font-semibold transition-colors"
                  >
                    Create a Listing
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#e4e6eb] hover:bg-[#d8dadf] text-[#050505] text-[14px] font-semibold transition-colors"
                  >
                    Browse Marketplace
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sandbox Info */}
          <div className="mt-6 rounded-xl bg-[#f0f2f5] p-4 flex items-start gap-3 text-[13px] text-[#65676b]">
            <ShieldCheck className="h-5 w-5 text-[#1877f2] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#050505]">
                Stripe Sandbox Mode:
              </span>{" "}
              You can complete onboarding using Stripe&apos;s test identity and
              bank details (e.g. phone <code>000-000-0000</code>, SSN{" "}
              <code>000-00-0000</code>, test bank{" "}
              <code>000123456789</code>). Platform fee is 10% per sale.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConnectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-10 text-[#65676b]">
          Loading Stripe Connect...
        </div>
      }
    >
      <ConnectStripeContent />
    </Suspense>
  );
}
