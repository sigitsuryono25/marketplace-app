import { NextRequest, NextResponse } from "next/server";
import {
  calculatePlatformFeeCents,
  getAppOrigin,
  stripe,
} from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listingId, buyerEmail } = body;

    if (!listingId || typeof listingId !== "string") {
      return NextResponse.json(
        { error: "listingId is required" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      );
    }

    if (listing.is_sold) {
      return NextResponse.json(
        { error: "This item has already been sold" },
        { status: 400 }
      );
    }

    const amountCents = Math.round(Number(listing.price) * 100);
    if (amountCents < 50) {
      return NextResponse.json(
        { error: "Minimum checkout amount is $0.50" },
        { status: 400 }
      );
    }

    const { data: sellerAccount } = await supabase
      .from("seller_accounts")
      .select("*")
      .ilike("email", listing.seller_email)
      .maybeSingle();

    if (!sellerAccount || !sellerAccount.charges_enabled) {
      return NextResponse.json(
        { error: "Seller has not completed Stripe Connect onboarding" },
        { status: 400 }
      );
    }

    const platformFeeCents = calculatePlatformFeeCents(amountCents);
    const origin = getAppOrigin(request);

    // Direct Charge on the seller's connected account with 10% application fee
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: listing.title,
                description: listing.description || undefined,
                images:
                  listing.image_url && listing.image_url.startsWith("http")
                    ? [listing.image_url]
                    : undefined,
              },
              unit_amount: amountCents,
            },
            quantity: 1,
          },
        ],
        payment_intent_data: {
          application_fee_amount: platformFeeCents,
        },
        customer_email:
          typeof buyerEmail === "string" && buyerEmail.trim()
            ? buyerEmail.trim()
            : undefined,
        metadata: {
          listing_id: listing.id,
          seller_email: listing.seller_email,
          platform_fee_cents: String(platformFeeCents),
        },
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&listing_id=${encodeURIComponent(listing.id)}&account_id=${encodeURIComponent(sellerAccount.stripe_account_id)}`,
        cancel_url: `${origin}/item/${encodeURIComponent(listing.id)}`,
      },
      { stripeAccount: sellerAccount.stripe_account_id }
    );

    // Record pending order in Supabase
    await supabase.from("orders").insert({
      listing_id: listing.id,
      buyer_email:
        typeof buyerEmail === "string" && buyerEmail.trim()
          ? buyerEmail.trim()
          : null,
      seller_email: listing.seller_email,
      amount_cents: amountCents,
      platform_fee_cents: platformFeeCents,
      stripe_session_id: session.id,
      stripe_account_id: sellerAccount.stripe_account_id,
      status: "pending",
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("POST /api/stripe/checkout error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to create Stripe Checkout session",
      },
      { status: 500 }
    );
  }
}
