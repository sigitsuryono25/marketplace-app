import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  const supabase = getServerSupabase();

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      // Ignore events from other candidates in the shared Stripe sandbox
      const { data: existingOrder } = await supabase
        .from("orders")
        .select("*")
        .eq("stripe_session_id", session.id)
        .maybeSingle();

      const listingId = session.metadata?.listing_id || existingOrder?.listing_id;

      if (!existingOrder && !listingId) {
        return NextResponse.json({ received: true, ignored: true });
      }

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

      if (listingId) {
        await supabase
          .from("listings")
          .update({ is_sold: true })
          .eq("id", listingId);
      }
    } else if (event.type === "account.updated") {
      const account = event.data.object as Stripe.Account;

      // Only update if this connected account belongs to our marketplace
      const { data: sellerAccount } = await supabase
        .from("seller_accounts")
        .select("id")
        .eq("stripe_account_id", account.id)
        .maybeSingle();

      if (sellerAccount) {
        await supabase
          .from("seller_accounts")
          .update({
            charges_enabled: Boolean(account.charges_enabled),
            payouts_enabled: Boolean(account.payouts_enabled),
            details_submitted: Boolean(account.details_submitted),
          })
          .eq("id", sellerAccount.id);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
