import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");
    const accountId = searchParams.get("account_id");
    const listingId = searchParams.get("listing_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "session_id is required" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();

    // Look up existing order to resolve connected account if not passed
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("*")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    const stripeAccount = accountId || existingOrder?.stripe_account_id;

    const session = await stripe.checkout.sessions.retrieve(
      sessionId,
      {},
      stripeAccount ? { stripeAccount } : undefined
    );

    const targetListingId =
      listingId || session.metadata?.listing_id || existingOrder?.listing_id;

    if (session.payment_status === "paid") {
      const buyerEmail =
        session.customer_details?.email ||
        session.customer_email ||
        existingOrder?.buyer_email ||
        null;
      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id || null;

      if (existingOrder) {
        await supabase
          .from("orders")
          .update({
            status: "paid",
            buyer_email: buyerEmail,
            stripe_payment_intent_id: paymentIntentId,
          })
          .eq("id", existingOrder.id);
      }

      if (targetListingId) {
        await supabase
          .from("listings")
          .update({ is_sold: true })
          .eq("id", targetListingId);
      }
    }

    const { data: order } = await supabase
      .from("orders")
      .select("*")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    const { data: listing } = targetListingId
      ? await supabase
          .from("listings")
          .select("*")
          .eq("id", targetListingId)
          .maybeSingle()
      : { data: null };

    return NextResponse.json({
      paid: session.payment_status === "paid",
      order,
      listing,
    });
  } catch (err) {
    console.error("GET /api/stripe/checkout/verify error:", err);
    return NextResponse.json(
      { error: "Failed to verify checkout session" },
      { status: 500 }
    );
  }
}
